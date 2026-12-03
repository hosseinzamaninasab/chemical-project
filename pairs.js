'use strict';

const pairCasToCid = new Map([
  ['64-19-7', 176], ['77-92-9', 311], ['7647-01-0', 313],
  ['7697-37-2', 944], ['7664-38-2', 1004], ['7664-93-9', 1118],
  ['7681-52-9', 23665760], ['7778-54-3', 24504], ['7664-41-7', 222],
  ['7722-84-1', 784], ['1310-73-2', 14798], ['7429-90-5', 5359268],
  ['144-55-8', 516892], ['7732-18-5', 962], ['7647-14-5', 5234],
  ['67-64-1', 180], ['67-63-0', 3776], ['64-17-5', 702], ['56-81-5', 753]
]);

const pairMethodSources = [
  ['pairRegulationLink', 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32020R0878'],
  ['pairGuideLink', 'https://response.restoration.noaa.gov/sites/default/files/cameo_chem.pdf#page=2']
];

const pairScenarios = {
  storage: {label: 'pairScenarioStorage', guide: 'pairStorageGuide', section: 'section7', evidence: 'sdsSec7'},
  release: {label: 'pairScenarioRelease', guide: 'pairReleaseGuide', section: 'section6', evidence: 'sdsSec6'},
  process: {label: 'pairScenarioProcess', guide: 'pairProcessGuide', section: 'section7', evidence: 'sdsSec7'}
};

const pairContextFields = [
  ['temperature', 'pairTemperature', 80],
  ['container', 'pairContainer', 120],
  ['pressure', 'pairPressure', 100],
  ['conditions', 'pairConditions', 800]
];

let pairContext = normalizedPairContext();
let pairContextOpen = true;

function normalizedPairContext(saved) {
  const clean = {scenario: Object.hasOwn(pairScenarios, saved?.scenario) ? saved.scenario : ''};
  for (const [field, , length] of pairContextFields) {
    clean[field] = typeof saved?.[field] === 'string' ? saved[field].slice(0, length) : '';
  }
  clean.verified = Array.isArray(saved?.verified)
    ? saved.verified.filter(key => typeof key === 'string' && key.length <= 3000).slice(0, 100)
    : [];
  return clean;
}

function getPairContext() {
  const selected = rows.map(row => manualPairIdentity(row.chemical)?.key).filter(Boolean);
  return {...pairContext, verified: pairContext.verified.filter(key => selected.includes(key))};
}

function setPairContext(saved) {
  pairContext = normalizedPairContext(saved);
}

function notifyPairContextChange() {
  document.dispatchEvent(new CustomEvent('pair-context-change'));
}

function manualPairIdentity(chemical) {
  if (chemical.cid || !pairCasToCid.has(chemical.cas)) return null;
  const productKey = sdsProductKey(chemical);
  const product = sdsProducts.get(productKey);
  const url = httpsLink(product?.url || chemical.source);
  const key = url && JSON.stringify([productKey, chemical.name, chemical.cas, url, product?.productName,
    product?.supplier, product?.grade, product?.revision]);
  return {cid: pairCasToCid.get(chemical.cas), cas: chemical.cas, key, url};
}

function pairIdentity(chemical, context) {
  const mappedCid = pairCasToCid.get(chemical.cas);
  if (chemical.cid && mappedCid && chemical.cid !== mappedCid) return {conflict: true};
  if (chemical.cid === 45051737) return {conflict: true}; // Alternate structure returned for sodium hypochlorite CAS.
  if (chemical.cid) return {cid: chemical.cid};

  const manual = manualPairIdentity(chemical);
  if (manual?.key && context.verified.includes(manual.key)) {
    return {cid: manual.cid, cas: manual.cas, url: manual.url};
  }
  return {};
}

function pairProductEvidence(chemical, scenario) {
  const product = sdsProducts.get(sdsProductKey(chemical));
  const fields = [scenario.evidence, 'sdsSec10'];
  const notes = fields.map(field => ({
    label: field === 'sdsSec6' ? 'pairSdsSection6' : field === 'sdsSec7' ? 'pairSdsSection7' : 'pairSdsSection10',
    value: product?.[field]?.trim() || ''
  }));
  return {
    chemical, name: product?.productName || '', revision: product?.revision || '', url: verifiedProduct(chemical) || '',
    notes
  };
}

function pairProductReview(a, b, context) {
  const scenario = pairScenarios[context.scenario];
  if (!scenario) return null;
  const products = [a, b].map(chemical => pairProductEvidence(chemical, scenario));
  const hasConditions = ['temperature', 'container', 'conditions'].every(field => context[field]?.trim());
  const complete = hasConditions && products.every(product => product.url && product.notes.every(note => note.value));
  return {complete, products};
}

function renderPairProductReview(review) {
  const panel = node('details', '', 'pair-product-review');
  panel.append(node('summary', t('pairProductReview')),
    node('p', t(review.complete ? 'pairScenarioDocumented' : 'pairScenarioIncomplete'), 'muted'));
  for (const product of review.products) {
    const item = node('div');
    item.append(node('strong', product.name || localName(product.chemical)));
    if (product.url) item.append(' · ', link(t('exactSupplierSds'), product.url), ' · ', node('bdi', product.revision));
    for (const note of product.notes) {
      if (note.value) item.append(node('p', `${t(note.label)} · ${note.value}`, 'muted'));
    }
    const edit = button(t('sdsProductReview'), 'mini-link', () => openReference(product.chemical, 9, true));
    edit.setAttribute('aria-label', `${t('sdsProductReview')} · ${localName(product.chemical)}`);
    item.append(edit);
    panel.append(item);
  }
  return panel;
}

function currentPairFindings(chemicals, context = getPairContext()) {
  const identities = chemicals.map(chemical => pairIdentity(chemical, context));
  const commercial = new Set(rows.filter(row => row.kind === 'product').map(row => row.chemical));
  const findings = [];
  for (let index = 0; index < chemicals.length; index++) {
    for (let other = index + 1; other < chemicals.length; other++) {
      const firstIdentity = identities[index];
      const secondIdentity = identities[other];
      const identity = [firstIdentity, secondIdentity];
      const a = chemicals[index];
      const b = chemicals[other];
      const record = {a, b, identity, productReview: pairProductReview(a, b, context)};
      if (commercial.has(a) || commercial.has(b)) {
        findings.push({...record, status: 'unresolved', reason: 'unresolvedProduct', evidence: null});
        continue;
      }
      if (identity.some(item => item.conflict)) {
        findings.push({...record, status: 'unresolved', reason: 'unresolvedIdentityConflict', evidence: null});
        continue;
      }
      if (!firstIdentity.cid || !secondIdentity.cid) {
        findings.push({...record, status: 'unresolved', reason: 'unresolvedIdentity', evidence: null});
        continue;
      }
      const evidence = pairRules.find(({first, second}) =>
        (first.includes(firstIdentity.cid) && second.includes(secondIdentity.cid)) ||
        (first.includes(secondIdentity.cid) && second.includes(firstIdentity.cid)));
      findings.push({...record, status: evidence?.status || 'unresolved',
        reason: evidence ? undefined : 'unresolvedDetail', evidence: evidence || null});
    }
  }
  const priority = {incompatible: 0, reactive: 1, miscible: 2, soluble: 2, unresolved: 3};
  return findings.sort((a, b) => priority[a.status] - priority[b.status]);
}

function pairContextReportLines(saved, count = rows.length) {
  const context = normalizedPairContext(saved);
  const scenario = pairScenarios[context.scenario];
  const lines = [t('pairContextTitle')];
  if (scenario) lines.push(`${t('pairScenarioLabel')} · ${t(scenario.label)}`, t(scenario.guide));
  for (const [field, label] of pairContextFields) {
    if (context[field].trim()) lines.push(`${t(label)} · ${context[field].trim()}`);
  }
  if (lines.length === 1) lines.push(t('pairContextMissing'));
  if (count > 2) lines.push(t('pairMulti'));
  for (const [label, url] of pairMethodSources) lines.push(`${t(label)} · ${url}`);
  return lines;
}

function pairFindingReportLines(finding) {
  const {a, b, status, evidence, reason, identity, productReview} = finding;
  const lines = [`${localName(a)} + ${localName(b)} · ${t(status)}`];
  lines.push(evidence ? evidence.description[langIndex()] : t(reason || 'unresolvedDetail'));
  if (evidence) {
    lines.push(`${t('pairEvidenceScope')} · ${t(evidence.scope)}`, `${evidence.source} · ${evidence.url}`);
  }
  for (const item of identity || []) {
    if (!item.url) continue;
    lines.push(`${t('pairIdentityVerified', {cas: item.cas})} · ${item.url}`,
      `PubChem CID ${item.cid} · ${pubchemRecord(item.cid)}`);
  }
  if (productReview) {
    lines.push(t(productReview.complete ? 'pairScenarioDocumented' : 'pairScenarioIncomplete'));
    for (const product of productReview.products) {
      lines.push([product.name || localName(product.chemical), product.revision, product.url].filter(Boolean).join(' · '));
      for (const note of product.notes) if (note.value) lines.push(`${t(note.label)} · ${note.value}`);
    }
  }
  return lines;
}

function renderPairContext(onScenarioChange) {
  const section = node('details', '', 'pair-context');
  section.open = pairContextOpen;
  section.addEventListener('toggle', () => { pairContextOpen = section.open; });
  const fields = node('div', '', 'pair-context-fields');
  const label = node('label', t('pairScenarioLabel'));
  const select = node('select');
  select.append(new Option(t('pairScenarioUnset'), ''));
  for (const [value, scenario] of Object.entries(pairScenarios)) {
    select.append(new Option(t(scenario.label), value));
  }
  select.value = pairContext.scenario;
  label.append(select);
  fields.append(label);

  for (const [field, labelKey, length] of pairContextFields) {
    const fieldLabel = node('label', t(labelKey), field === 'conditions' ? 'pair-context-conditions' : '');
    const input = node(field === 'conditions' ? 'textarea' : 'input');
    input.dir = 'auto';
    input.maxLength = length;
    input.value = pairContext[field];
    if (field === 'conditions') {
      input.rows = 2;
      input.placeholder = t('pairConditionsHint');
    }
    input.addEventListener('input', () => {
      pairContext[field] = input.value;
      onScenarioChange();
      notifyPairContextChange();
    });
    fieldLabel.append(input);
    fields.append(fieldLabel);
  }

  const guide = node('p', '', 'muted pair-context-guide');
  const updateGuide = () => {
    const scenario = pairScenarios[pairContext.scenario];
    guide.hidden = !scenario;
    guide.textContent = scenario ? t(scenario.guide) : '';
  };
  select.addEventListener('change', () => {
    pairContext.scenario = select.value;
    updateGuide();
    onScenarioChange();
    notifyPairContextChange();
  });
  updateGuide();
  section.append(node('summary', t('pairContextTitle')), node('p', t('pairContextHelp'), 'muted'), fields, guide);
  return section;
}

function renderPairIdentityReview(chemicals, onChange) {
  const group = node('fieldset', '', 'pair-identity');
  let needsReview = false;
  group.append(node('legend', t('pairIdentityTitle')));
  for (const chemical of chemicals) {
    const identity = manualPairIdentity(chemical);
    if (!identity) continue;
    needsReview = true;
    const name = localName(chemical);
    if (!identity.key) {
      const item = node('div', t('pairIdentitySdsNeeded', {name}), 'pair-identity-item muted');
      item.append(button(t('pairSdsIdentityLink', {name}), 'mini-link', () => openReference(chemical, 0, true)));
      group.append(item);
      continue;
    }
    const label = node('label', '', 'check');
    const check = node('input');
    check.type = 'checkbox';
    check.checked = pairContext.verified.includes(identity.key);
    check.addEventListener('change', () => {
      pairContext.verified = pairContext.verified.filter(key => key !== identity.key);
      if (check.checked) pairContext.verified.push(identity.key);
      onChange();
      notifyPairContextChange();
    });
    const text = node('span', t('pairIdentityConfirm', {name, cas: identity.cas}));
    label.append(check, text);
    const item = node('div', '', 'pair-identity-item');
    const links = node('div', '', 'links');
    links.append(link(t('exactSupplierSds'), identity.url), link('PubChem', pubchemRecord(identity.cid)));
    item.append(label, links);
    group.append(item);
  }
  return needsReview ? group : null;
}

