'use strict';

const pcOrigin = 'https://pubchem.ncbi.nlm.nih.gov';
const pcCache = new Map();
let pcLane = Promise.resolve();

function getPubChem(path) {
  if (pcCache.has(path)) return pcCache.get(path);
  const pending = pcLane.then(async () => {
    const response = await fetch(pcOrigin + path, {signal: AbortSignal.timeout(12000)});
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`PubChem HTTP ${response.status}`);
    return response.json();
  });
  pcLane = pending.catch(() => {}).then(() => new Promise(resolve => setTimeout(resolve, 260)));
  pcCache.set(path, pending);
  pending.catch(() => pcCache.delete(path));
  if (pcCache.size > 48) pcCache.delete(pcCache.keys().next().value);
  return pending;
}

function pubchemRecord(cid, heading = '') {
  return `${pcOrigin}/compound/${cid}${heading ? '#section=' + encodeURIComponent(heading.replaceAll(' ', '-')) : ''}`;
}

function httpsLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

async function searchCompounds(query) {
  const known = starter.filter(item => [item.name, item.fa, item.cas, String(item.cid)]
    .some(value => value.toLowerCase() === query.toLowerCase()));
  if (known.length) return {chemicals: known};
  const field = /^\d{1,10}$/.test(query) ? 'cid' : 'name';
  const path = `/rest/pug/compound/${field}/${encodeURIComponent(query)}/property/Title,MolecularFormula,MolecularWeight/JSON`;
  const result = await getPubChem(path);
  const properties = result?.PropertyTable?.Properties || [];
  if (properties.length) {
    return {chemicals: properties.slice(0, 10).map(value => {
      const local = starter.find(item => item.cid === value.CID);
      return {
        ...local, cid: value.CID, name: local?.name || value.Title || `CID ${value.CID}`,
        formula: value.MolecularFormula, mw: value.MolecularWeight,
        cas: local?.cas
      };
    })};
  }
  if (field === 'cid' || /^\d+-\d+-\d+$/.test(query)) return {chemicals: []};
  const suggestions = await getPubChem(`/rest/autocomplete/compound/${encodeURIComponent(query)}/JSON?limit=8`);
  return {suggestions: suggestions?.dictionary_terms?.compound || []};
}

async function sectionData(cid, headings) {
  const tables = await Promise.allSettled(headings.map(async heading => {
    const path = `/rest/pug_view/data/compound/${cid}/JSON?heading=${encodeURIComponent(heading)}`;
    const response = await getPubChem(path);
    return response?.Record ? collectAnnotations(response.Record) : [];
  }));
  return {
    groups: tables.flatMap(table => table.status === 'fulfilled' ? table.value : []),
    failed: tables.filter(table => table.status === 'rejected').length
  };
}

function collectAnnotations(record) {
  const sources = new Map((record.Reference || []).map(ref => [ref.ReferenceNumber, ref]));
  const groups = [];
  function visit(section) {
    const grouped = new Map();
    for (const entry of section.Information || []) {
      const ref = sources.get(entry.ReferenceNumber);
      const items = (entry.Value?.StringWithMarkup || []).map(value => value.String.trim()).filter(Boolean);
      const numbers = entry.Value?.Number?.map(number => `${number} ${entry.Value.Unit || ''}`.trim()) || [];
      const icons = (entry.Value?.StringWithMarkup || []).flatMap(value => value.Markup || [])
        .filter(mark => /^https:\/\/pubchem\.ncbi\.nlm\.nih\.gov\/images\/ghs\/GHS0[1-9]\.svg$/.test(mark.URL))
        .map(mark => ({url: mark.URL, label: mark.Extra || mark.URL.match(/GHS\d+/)[0]}));
      if (!items.length && !numbers.length && !icons.length) continue;
      if (!grouped.has(entry.ReferenceNumber)) {
        grouped.set(entry.ReferenceNumber, {
          section: section.TOCHeading,
          name: ref?.SourceName || '',
          url: httpsLink(ref?.URL),
          entries: []
        });
      }
      grouped.get(entry.ReferenceNumber).entries.push({label: entry.Name, text: [...items, ...numbers], icons});
    }
    groups.push(...grouped.values());
    for (const child of section.Section || []) {
      if (child.TOCHeading !== 'CSL Reaction Information') visit(child);
    }
  }
  for (const section of record.Section || []) visit(section);
  return groups;
}

if (typeof module !== 'undefined') module.exports = {collectAnnotations, sectionData, httpsLink};
