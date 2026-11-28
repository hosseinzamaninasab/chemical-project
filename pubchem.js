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

// Localized names point to specific PubChem compounds. Trade names and
// product strengths are intentionally left to the supplier SDS.
const persianCompounds = [
  {cid: 180, fa: 'استون', aliases: ['پروپانون', 'دی متیل کتون']},
  {cid: 3776, fa: 'ایزوپروپانول', aliases: ['ایزوپروپیل الکل', 'الکل ایزوپروپیل', '۲ پروپانول']},
  {cid: 5234, fa: 'سدیم کلرید', aliases: ['کلرید سدیم', 'سدیم کلراید', 'کلراید سدیم']},
  {cid: 753, fa: 'گلیسرول', aliases: ['گلیسیرین', 'گلیسرین']},
  {cid: 176, fa: 'اسید استیک', aliases: ['استیک اسید', 'اسید اتانوئیک']},
  {cid: 516892, fa: 'سدیم بی‌کربنات', aliases: ['بی کربنات سدیم', 'سدیم هیدروژن کربنات', 'جوش شیرین']},
  {cid: 14798, fa: 'سدیم هیدروکسید', aliases: ['هیدروکسید سدیم', 'سود سوزآور']},
  {cid: 702, fa: 'اتانول', cas: '64-17-5', aliases: ['اتیل الکل', 'الکل اتیلیک', 'الکل اتیل']},
  {cid: 887, fa: 'متانول', cas: '67-56-1', aliases: ['متیل الکل', 'الکل متیلیک', 'الکل متیل']},
  {cid: 311, fa: 'اسید سیتریک', cas: '77-92-9', aliases: ['سیتریک اسید']},
  {cid: 313, fa: 'اسید هیدروکلریک', cas: '7647-01-0', aliases: ['هیدروکلریک اسید', 'هیدروژن کلرید']},
  {cid: 1118, fa: 'اسید سولفوریک', cas: '7664-93-9', aliases: ['سولفوریک اسید']},
  {cid: 23665760, fa: 'سدیم هیپوکلریت', cas: '7681-52-9', aliases: ['هیپوکلریت سدیم']},
  {cid: 14923, fa: 'آمونیوم هیدروکسید', cas: '1336-21-6', aliases: ['هیدروکسید آمونیوم']},
  {cid: 222, fa: 'آمونیاک', aliases: []},
  {cid: 1140, fa: 'تولوئن', aliases: ['تولوین']},
  {cid: 14797, fa: 'پتاسیم هیدروکسید', aliases: ['هیدروکسید پتاسیم']},
  {cid: 8857, fa: 'اتیل استات', aliases: ['استات اتیل']}
];

function normalizedSearch(value) {
  return normalizedDigits(value.normalize('NFKC'))
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u061c]/g, '')
    .replace(/[\u200c\u200d]/g, ' ')
    .replace(/[\u0640\u064b-\u065f\u0670]/g, '')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ').trim();
}

function persianNameKey(value) {
  return normalizedSearch(value).replace(/[ -]/g, '');
}

function isValidCas(value) {
  if (!/^\d{2,7}-\d{2}-\d$/.test(value)) return false;
  const digits = value.replaceAll('-', '');
  const sum = [...digits.slice(0, -1)].reverse()
    .reduce((total, digit, index) => total + Number(digit) * (index + 1), 0);
  return sum % 10 === Number(digits.at(-1));
}

async function compoundProperties(field, value) {
  const options = field === 'identifier' ? '?identifier_type=CAS' : '';
  const path = `/rest/pug/compound/${field}/${encodeURIComponent(value)}/property/Title,MolecularFormula,MolecularWeight/JSON${options}`;
  const data = await getPubChem(path);
  return data?.PropertyTable?.Properties || [];
}

async function compoundCasNumbers(cids) {
  if (!cids.length) return new Map();
  const data = await getPubChem(`/rest/pug/compound/cid/${cids.join(',')}/identifiers/JSON?identifier_type=CAS`);
  return new Map((data?.InformationList?.Information || []).map(item => [
    item.CID,
    [...new Set((item.Identifiers || []).filter(entry => entry.Type === 'CAS')
      .map(entry => entry.Identifier).filter(isValidCas))]
  ]));
}

async function searchCompounds(query) {
  const entered = normalizedSearch(query);
  const seekCas = /^CAS(?:\s+RN)?\b/i.test(entered) || (/^[\d-]+$/.test(entered) && entered.includes('-'));
  const value = entered.replace(/^(?:CAS(?:\s+RN)?|CID)\s*:?\s*(?=\d)/i, '');
  if (seekCas && !isValidCas(value)) return {error: 'invalidCas'};

  const key = persianNameKey(value);
  const known = starter.find(item => item.name.toLowerCase() === value.toLowerCase()
    || persianNameKey(item.fa) === key || String(item.cid) === value);
  if (known && !seekCas) return {chemicals: [known]};

  const localized = persianCompounds.find(item => [item.fa, ...item.aliases]
    .some(name => persianNameKey(name) === key));
  const cidSearch = /^\d{1,10}$/.test(value) || localized;
  if (!cidSearch && !seekCas && /[\u0600-\u06ff]/.test(value)) return {message: 'unknownPersianName'};

  let properties;
  try {
    properties = await compoundProperties(
      seekCas ? 'identifier' : cidSearch ? 'cid' : 'name',
      localized?.cid ?? value
    );
  } catch (error) {
    const offline = seekCas && starter.find(item => item.cas === value);
    if (offline) return {notice: 'localCasMatch', chemicals: [offline]};
    throw error;
  }

  if (properties.length) {
    // PubChem can associate a submitted CAS number with more than one CID.
    const preferred = seekCas && (starter.find(item => item.cas === value)
      || persianCompounds.find(item => item.cas === value));
    const first = [...properties].sort((a, b) =>
      Number(b.CID === preferred?.cid) - Number(a.CID === preferred?.cid));
    const chemicals = first.slice(0, 10).map(compound => {
      const local = starter.find(item => item.cid === compound.CID);
      const translation = persianCompounds.find(item => item.cid === compound.CID);
      return {
        ...local, cid: compound.CID, name: local?.name || compound.Title || `CID ${compound.CID}`,
        fa: local?.fa || translation?.fa, formula: compound.MolecularFormula, mw: compound.MolecularWeight,
        cas: seekCas ? value : local?.cas || translation?.cas
      };
    });
    if (seekCas) return {chemicals, notice: properties.length > 1 ? 'multipleCasResults' : undefined};

    const cids = chemicals.filter(item => !item.cas).map(item => item.cid);
    try {
      const casLists = await compoundCasNumbers(cids);
      for (const item of chemicals) {
        const casNumbers = casLists.get(item.cid) || [];
        if (!item.cas && casNumbers.length === 1) item.cas = casNumbers[0];
        if (!item.cas && casNumbers.length > 1) item.casOptions = casNumbers;
      }
    } catch {
      return {chemicals, notice: 'casUnavailable'};
    }
    return {chemicals};
  }

  if (cidSearch || seekCas) return {chemicals: []};
  const suggestions = await getPubChem(`/rest/autocomplete/compound/${encodeURIComponent(value)}/JSON?limit=8`);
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
