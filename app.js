'use strict';

const $ = id => document.getElementById(id);
let locale = 'fa';
try { if (localStorage.getItem('chemical-project-language') === 'en') locale = 'en'; } catch {}
let rows = [];
let nextRow = 0;
let report = null;
let errorKey = '';
let reference = null;
let lookupRecord = null;
let sectionIndex = 1;
let sectionRun = 0;
let searchRun = 0;
let pickerTarget;
let searchState = {};
let recordNotice = '';
let exampleReview = false;

const colors = ['#15917a', '#77ac37', '#8572bb', '#3582a3', '#d68c31', '#ba6073'];
const langIndex = () => Number(locale === 'fa');
const t = (key, values = {}) => ui[key][langIndex()].replace(/\{(\w+)\}/g, (_, name) => values[name]);
const localName = item => (locale === 'fa' && item.fa) || item.name;
const number = value => new Intl.NumberFormat(locale, {maximumFractionDigits: 3}).format(value);
const componentPercent = units => new Intl.NumberFormat(locale, {style: 'percent', maximumFractionDigits: 8}).format(units / 100000);
const percent = units => new Intl.NumberFormat(locale, {style: 'percent', maximumFractionDigits: 3}).format(units / 100000);
const same = (a, b) => {
  if (a.cid && b.cid) return a.cid === b.cid;
  if (a.cas && b.cas) return a.cas === b.cas;
  return a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
};

function node(tag, text = '', className = '') {
  const item = document.createElement(tag);
  item.textContent = text;
  item.className = className;
  return item;
}

function button(text, className, callback) {
  const item = node('button', text, className);
  item.type = 'button';
  item.addEventListener('click', callback);
  return item;
}

function link(text, url) {
  const item = node('a', text);
  item.href = url;
  item.target = '_blank';
  item.rel = 'noopener noreferrer';
  return item;
}

function technical(text, tag = 'bdi') {
  const item = node(tag, text, 'technical');
  item.dir = 'ltr';
  return item;
}

function renderLanguage() {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
  document.title = `${t('brand')} · ${t('heroTag')}`;
  document.querySelectorAll('[data-t]').forEach(item => { item.textContent = t(item.dataset.t); });
  $('language').textContent = locale === 'fa' ? 'English' : 'فارسی';
  $('language').lang = locale === 'fa' ? 'en' : 'fa';
  $('nav').setAttribute('aria-label', locale === 'fa' ? 'ناوبری اصلی' : 'Main navigation');
  $('query').placeholder = t('searchPlaceholder');
  $('close-picker').setAttribute('aria-label', t('close'));
  $('progress').setAttribute('aria-label', t('total'));
  renderScienceFields();
  renderQuick();
  renderRows();
  updateComposition();
  renderReference();
  renderPairs();
  renderPairSummary();
  renderRecordNotice();
  if ($('picker').open) renderSearch();
}

function renderQuick() {
  const label = node('span', t('reagent'), 'quick-label');
  $('quick').replaceChildren(label, ...starter.slice(0, 4).map(item =>
    button(localName(item), 'chip', () => addChemical(item))
  ));
}

function addChemical(item, target = null) {
  if (rows.some(row => row.id !== target && same(item, row.chemical))) {
    showError('duplicate');
    return false;
  }
  const row = rows.find(row => row.id === target);
  const classification = {chemical: {...item}, skin: item.skin ?? '?', eye: item.eye ?? '?', rule: '?', kind: '', components: [], limitReview: ''};
  if (row) {
    sdsProducts.delete(sdsProductKey(row.chemical));
    Object.assign(row, classification);
  }
  else rows.push({id: ++nextRow, amount: '', ...classification});
  formulationChanged();
  refreshMixture();
  return true;
}

function refreshMixture() {
  $('additive').checked = false;
  report = null;
  showError('');
  renderRows();
  updateComposition();
  renderReference();
  renderPairs();
  renderPairSummary();
}

function invalidateExample() {
  if (!exampleReview) return;
  exampleReview = false;
  $('demo-scope').hidden = true;
}

function formulationChanged() {
  invalidateExample();
  $('mixture-ph').value = '';
  $('mixture-reserve').value = '';
  $('mixture-method').value = '';
  clearDocumentedHazards();
}

const hazardFields = ['evidenceOral', 'evidenceDermal', 'evidenceInhalation', 'evidenceSensitization', 'evidenceOrgan', 'evidencePhysical', 'evidenceReactivity', 'evidenceEnvironmental'];

function renderScienceFields() {
  const fields = $('hazard-fields');
  if (!fields.children.length) {
    for (const key of hazardFields) {
      const label = node('label');
      const input = node('input');
      input.id = key;
      input.maxLength = 400;
      input.dir = 'auto';
      label.append(node('span'), input);
      fields.append(label);
    }
  }
  hazardFields.forEach((key, index) => { fields.children[index].firstChild.textContent = t(key); });
  updateConditionVisibility();
}

function updateConditionVisibility() {
  const aqueous = $('mixture-phase').value === 'aqueous';
  $('ph-field').hidden = !aqueous;
  $('reserve-field').hidden = !aqueous;
  $('demo-scope').hidden = !exampleReview;
}

function mixtureConditions() {
  return {
    phase: $('mixture-phase').value,
    ph: $('mixture-ph').value,
    reserve: $('mixture-reserve').value,
    method: $('mixture-method').value,
    example: exampleReview
  };
}

function setMixtureConditions(conditions = {}) {
  for (const key of ['phase', 'ph', 'reserve', 'method']) {
    $(`mixture-${key}`).value = conditions[key] || '';
  }
  exampleReview = Boolean(conditions.example);
  updateConditionVisibility();
}

function documentedHazards() {
  return {
    values: Object.fromEntries(hazardFields.map(key => [key, $(key).value.trim()])),
    origin: $('hazard-origin').value,
    source: httpsLink($('hazard-source').value),
    revision: $('hazard-revision').value
  };
}

function setDocumentedHazards(evidence = {}) {
  for (const key of hazardFields) $(key).value = evidence.values?.[key] || '';
  $('hazard-origin').value = evidence.origin || '';
  $('hazard-source').value = evidence.source || '';
  $('hazard-revision').value = evidence.revision || '';
}

function clearDocumentedHazards() {
  setDocumentedHazards();
}

function verifiedProduct(chemical) {
  const product = sdsProducts.get(sdsProductKey(chemical));
  return product?.productName && product.supplier && product.grade &&
    /^\d{4}-\d{2}-\d{2}$/.test(product.revision) && httpsLink(product.url);
}

function ingredientIdentity(chemical) {
  const group = node('div', '', 'identity');
  group.append(node('strong', localName(chemical)));
  const id = [chemical.cas && `CAS ${chemical.cas}`, chemical.cid && `CID ${chemical.cid}`, chemical.formula]
    .filter(Boolean).join(' · ');
  if (id) group.append(technical(id, 'small'));
  return group;
}

const ingredientTypes = {substance: 'singleSubstance', product: 'commercialProduct'};
const evidenceOrigins = {supplier: 'originSupplier', test: 'originTest', other: 'originOther'};

function compositionWeight(part) {
  if (part.finalLow === null) return '—';
  const low = componentPercent(part.finalLow);
  return part.finalLow === part.finalHigh ? low : `${low} – ${componentPercent(part.finalHigh)}`;
}

function updateProductComposition(row, element) {
  const units = percentageUnits(row.amount);
  const scope = productComposition(units > 0 && units < 100000 ? units : null, row.components);
  scope.parts.forEach((part, i) => {
    element.querySelectorAll('.component-weight')[i].textContent = compositionWeight(part);
  });
  const status = element.querySelector('.composition-status');
  status.textContent = t(scope.invalid ? 'compositionInvalid' :
    scope.complete ? 'compositionCovered' : 'compositionPartial');
}

function ingredientCompositionEditor(row) {
  const panel = node('div', '', 'ingredient-composition');
  const label = node('label');
  const select = node('select');
  const name = localName(row.chemical);
  select.setAttribute('aria-label', `${t('ingredientKind')} · ${name}`);
  select.add(new Option(t('ingredientKindPrompt'), ''));
  for (const [value, key] of Object.entries(ingredientTypes)) select.add(new Option(t(key), value));
  select.value = row.kind || '';
  label.append(node('span', t('ingredientKind')), select);
  const details = node('details');
  details.open = row.kind === 'product';
  details.hidden = row.kind !== 'product';
  const values = node('div', '', 'component-rows');
  const status = node('p', '', 'muted composition-status');
  status.setAttribute('aria-live', 'polite');
  const changed = () => {
    formulationChanged();
    invalidateReview();
  };
  select.addEventListener('change', () => {
    row.kind = select.value;
    details.open = row.kind === 'product';
    details.hidden = row.kind !== 'product';
    changed();
    renderPairs();
    renderPairSummary();
  });
  const renderParts = () => {
    values.replaceChildren(...(row.components || []).map((component, index) => {
      const field = node('div', '', 'component-row');
      const legend = node('legend', t('compositionComponent', {number: number(index + 1)}));
      const group = node('fieldset', '', 'component-fields');
      group.append(legend);
      for (const [key, copy] of [['name', 'componentName'], ['cas', 'componentCas'],
        ['low', 'componentLow'], ['high', 'componentHigh']]) {
        const input = node('input');
        input.value = component[key] || '';
        input.maxLength = key === 'name' ? 120 : 24;
        input.dir = key === 'name' ? 'auto' : 'ltr';
        if (key === 'low' || key === 'high') input.inputMode = 'decimal';
        input.addEventListener('input', () => {
          component[key] = input.value;
          changed();
        });
        const label = node('label', t(copy));
        label.append(input);
        group.append(label);
      }
      const result = node('p', '', 'muted');
      result.append(node('span', t('componentFinal')), ' · ', node('bdi', '', 'component-weight'));
      const remove = button(t('removeComponent'), 'mini-link', () => {
        row.components.splice(index, 1);
        renderParts();
        changed();
        add.focus();
      });
      field.append(group, result, remove);
      return field;
    }));
    updateProductComposition(row, panel);
  };
  const add = button(t('addComponent'), 'mini-link', () => {
    row.components ||= [];
    row.components.push({name: '', cas: '', low: '', high: ''});
    renderParts();
    changed();
    values.lastElementChild.querySelector('input').focus();
  });
  details.append(node('summary', t('compositionTitle')), node('p', t('compositionHelp'), 'muted'), values, add, status);
  panel.append(label, details);
  renderParts();
  return panel;
}

function renderRows() {
  $('rows').replaceChildren(...rows.map(row => {
    const {id, chemical} = row;
    const item = node('div', '', 'ingredient');
    item.dataset.row = id;
    const color = node('span', '', 'swatch');
    color.style.background = colors[rows.indexOf(row) % colors.length];
    const label = node('label', t('weight'), 'percent-field');
    const field = node('input');
    field.inputMode = 'decimal';
    field.autocomplete = 'off';
    field.maxLength = 32;
    field.placeholder = locale === 'fa' ? 'مثال: ۲۵' : 'e.g. 25';
    field.dir = 'ltr';
    field.value = row.amount;
    field.setAttribute('aria-label', `${t('weight')} · ${localName(chemical)}`);
    const problem = node('span', '', 'amount-problem error');
    problem.id = `amount-error-${id}`;
    problem.hidden = true;
    field.setAttribute('aria-describedby', problem.id);
    field.addEventListener('input', () => {
      row.amount = field.value;
      row.touched = true;
      formulationChanged();
      invalidateReview();
    });
    label.append(field);
    const references = node('div', '', 'row-links');
    references.append(
      button('SDS', 'mini-link', () => openReference(chemical, 1, true)),
      button(t('change'), 'mini-link', () => openPicker(id)),
      button(t('anotherProduct'), 'mini-link', () => {
        rows.splice(rows.indexOf(row) + 1, 0, {
          id: ++nextRow, chemical: {...chemical}, skin: '?', eye: '?', rule: '?', amount: ''
        });
        formulationChanged();
        refreshMixture();
        openReference(rows.find(item => item.id === nextRow).chemical, 1, true);
      })
    );
    references.firstChild.setAttribute('aria-label', t('openSds', {name: localName(chemical)}));
    const remove = button('×', 'button icon remove', () => {
      const index = rows.indexOf(row);
      sdsProducts.delete(sdsProductKey(chemical));
      rows.splice(index, 1);
      formulationChanged();
      refreshMixture();
      ($('rows').children[index]?.querySelector('input') || $('add')).focus();
    });
    remove.setAttribute('aria-label', t('remove', {name: localName(chemical)}));
    const identity = ingredientIdentity(chemical);
    const product = sdsProducts.get(sdsProductKey(chemical));
    if (product?.productName) identity.append(node('small', product.productName));
    else if (rows.some(other => other !== row && same(other.chemical, chemical))) {
      identity.append(node('small', t('productInstance', {number: number(rows.indexOf(row) + 1)})));
    }
    item.append(color, identity, label, remove, references, problem, ingredientCompositionEditor(row));
    return item;
  }));

  $('classifications').replaceChildren(...rows.map(row => {
    const group = node('div', '', 'classification-row');
    const createField = (endpoint, codes) => {
      const label = node('label', t(endpoint));
      const select = node('select');
      select.setAttribute('aria-label', `${t(endpoint)} · ${localName(row.chemical)}`);
      const opts = [['?', t('unknown')], ['', t('unclassified')], ...codes.map(code => [code, code])];
      for (const [value, title] of opts) select.add(new Option(title, value));
      select.value = row[endpoint];
      select.disabled = endpoint === 'eye' && row.skin === 'H314';
      select.addEventListener('change', () => {
        row[endpoint] = select.value;
        invalidateExample();
        if (endpoint === 'skin') group.querySelectorAll('select')[1].disabled = row.skin === 'H314';
        invalidateReview();
      });
      label.append(select);
      return label;
    };
    group.append(node('strong', localName(row.chemical)), createField('skin', ['H314','H315']), createField('eye', ['H318','H319']));
    const limit = knownLimit(row.chemical);
    const rule = node('label', t('ruleLabel'), 'rule-control');
    if (limit) {
      const details = node('div', '', 'rule-control');
      details.append(node('strong', t('ruleKnown')), ' · ', link(`${t('clpSource')} ${limit.index}`, limit.source));
      group.append(details);
    } else {
      const select = node('select');
      select.setAttribute('aria-label', `${t('ruleLabel')} · ${localName(row.chemical)}`);
      for (const [value, title] of [['?', 'unknown'], ['generic', 'ruleGeneric'], ['specific', 'ruleSpecific']]) {
        select.add(new Option(t(title), value));
      }
      select.value = row.rule;
      select.addEventListener('change', () => {
        row.rule = select.value;
        invalidateExample();
        invalidateReview();
      });
      rule.append(select);
      const review = node('label', t('limitReview'), 'rule-control');
      const reference = node('input');
      reference.maxLength = 400;
      reference.dir = 'auto';
      reference.value = row.limitReview || '';
      reference.placeholder = t('limitReviewExample');
      reference.addEventListener('input', () => {
        row.limitReview = reference.value;
        invalidateExample();
        invalidateReview();
      });
      review.append(reference);
      group.append(rule, review, link(`${t('clpSource')} · ${annexViVersion}`, clpAnnexI));

    }
    if (!limit) {
      const state = node('span', t(verifiedProduct(row.chemical) ? 'sdsProductLinked' : 'sdsProductIncomplete'), 'muted');
      const evidence = node('div', '', 'classification-evidence');
      evidence.append(state, button(t('sdsProductReview'), 'mini-link', () => openReference(row.chemical, 1, true)));
      group.append(evidence);
    }
    return group;
  }));
  if (!rows.length) $('classifications').append(node('p', t('noIngredients'), 'muted'));
}

function showError(key) {
  errorKey = key;
  $('error').hidden = !key;
  $('error').textContent = key ? t(key) : '';
}

function clearReview() {
  report = null;
  showError('');
  updateComposition();
}

function invalidateReview() {
  $('additive').checked = false;
  clearReview();
}

function liveRows() {
  return rows.map(row => {
    const value = percentageUnits(row.amount);
    const valid = Number.isInteger(value) && value > 0 && value < 100000;
    return {...row, units: valid ? value : null, evidence: Boolean(verifiedProduct(row.chemical))};
  });
}

function updateComposition() {
  const ingredients = liveRows();
  for (const row of ingredients) {
    const {id, amount, units, touched, kind} = row;
    const problem = $(`amount-error-${id}`);
    const field = problem.parentNode.querySelector('input');
    const invalid = touched && units === null;
    field.setAttribute('aria-invalid', String(Boolean(invalid)));
    problem.hidden = !invalid;
    problem.textContent = invalid ? t(amount.trim() ? 'invalidAmount' : 'missingAmount') : '';
    if (kind === 'product') updateProductComposition(row, problem.parentElement.querySelector('.ingredient-composition'));
  }
  const incomplete = ingredients.some(item => item.units === null);
  const total = ingredients.reduce((sum, item) => sum + (item.units ?? 0), 0);
  $('total').textContent = incomplete ? `— / ${percent(100000)}` : `${percent(total)} / ${percent(100000)}`;
  $('total-box').classList.toggle('over', !incomplete && total > 100000);
  $('progress').hidden = incomplete;
  $('progress').value = Math.min(total, 100000) / 1000;
  $('balance').textContent = incomplete ? t('pendingTotal') : total === 100000 ? t('complete') :
    t(total > 100000 ? 'excess' : 'remaining', {value: percent(Math.abs(100000 - total))});
  showError(errorKey);
  renderReport(ingredients);
}

function renderChart(ingredients) {
  const card = node('div', '', 'chart-card');
  const values = ingredients.map(item => item.units);
  const incomplete = values.includes(null);
  const sum = values.reduce((a, b) => a + (b ?? 0), 0);
  const base = Math.max(sum, 100000);
  let start = 0;
  const sectors = values.flatMap((value, index) => {
    if (!value) return [];
    const end = start + value * 100 / base;
    const range = `${colors[index % colors.length]} ${start}% ${end}%`;
    start = end;
    return [range];
  });
  sectors.push(`#dbe8e1 ${Math.min(start, 100)}% 100%`);
  const ring = node('div', '', 'chart-ring');
  ring.style.setProperty('--segments', `conic-gradient(${sectors.join(',')})`);
  if (!sum || incomplete) ring.classList.add('ring-empty');
  ring.setAttribute('aria-hidden', 'true');
  const center = node('div', '', 'chart-center');
  center.append(node('strong', incomplete ? '—' : percent(sum)), node('span', t('chart')));
  ring.append(center);
  const details = node('div', '', 'chart-info');
  if (ingredients.length) {
    const list = node('ul');
    ingredients.forEach(({chemical}, index) => {
      const item = node('li');
      const swatch = node('span', '', 'swatch');
      swatch.style.background = colors[index % colors.length];
      item.append(swatch, node('span', localName(chemical)), node('bdi', values[index] === null ? '—' : percent(values[index])));
      list.append(item);
    });
    details.append(list);
  } else details.append(node('p', t('chartEmpty'), 'muted'));
  card.append(ring, details);
  return card;
}

function renderReport(ingredients) {
  $('report-status').textContent = t(report ? (report.result ? 'screened' : 'review') : 'awaiting');
  $('save-record').disabled = !report;
  $('export-record').disabled = !report;
  const output = $('report');
  output.replaceChildren(renderChart(ingredients));
  if (!report) return;

  output.append(node('p', `${t('recordTime')} · ${reviewDate(report.reviewedAt)} · ${t('rulesVersion')} ${report.rulesVersion}`, 'muted report-date'));
  if (report.conditions.example) output.append(node('p', t('demoScope'), 'note'));
  output.append(node('h3', t('section2'), 'block-title'), node('p', t(resultBasis(report)), 'muted'));
  const result = report.result;
  if (result) {
    for (const [endpoint, raw, weighted] of [['skin','skinCorrosive','skinScore'], ['eye','eyeDamaging','eyeScore']]) {
      const code = result[endpoint];
      const item = node('div', '', `finding ${code ? 'warning' : ''}`);
      const statement = node('p', code ? hazards[code][langIndex()] : t('threshold'), 'finding-text');
      if (code) statement.prepend(technical(code), ' · ');
      item.append(node('strong', t(endpoint)), statement,
        node('p', t(endpoint + 'Formula', {raw: percent(result[raw]), weighted: number(result[weighted] / 1000)}), 'muted'));
      output.append(item);
    }
    output.append(node('p', t('methodLimits'), 'muted report-date'), link(t('genericSource'), clpAnnexI));
  } else {
    output.append(node('p', t(report.reason), `finding ${report.blocked ? 'warning' : ''}`));
    for (const row of report.blocked || []) {
      const card = node('div', '', 'finding warning');
      card.append(node('strong', localName(row.chemical)));
      if (row.note) card.append(node('p', t(row.note)));
      if (row.source) card.append(link(`${t('clpSource')} ${row.index || ''}`, row.source));
      output.append(card);
    }
  }
  output.append(node('h3', t('section3'), 'block-title'));
  for (const row of ingredients) {
    const item = node('div', '', 'report-ingredient');
    item.append(node('strong', localName(row.chemical)), node('bdi', percent(row.units)),
      button('SDS', 'mini-link', () => openReference(row.chemical, 1, true)));
    item.lastChild.setAttribute('aria-label', t('openSds', {name: localName(row.chemical)}));
    output.append(item);
    if (row.kind === 'product') {
      const product = productComposition(row.units, row.components);
      const details = node('ul', '', 'report-components');
      for (const part of product.parts) details.append(node('li', componentReportText(part)));
      output.append(node('p', t('commercialProduct'), 'muted'), details);
    }
  }
  const supplemental = Object.entries(report.documented.values).filter(([, value]) => value);
  if (supplemental.length) {
    const section = node('section', '', 'documented-findings');
    section.append(node('h3', t('evidenceTitle'), 'block-title'));
    for (const [key, value] of supplemental) {
      const item = node('p', '', 'finding');
      item.append(node('strong', t(key)), ' · ', node('bdi', value));
      section.append(item);
    }
    const origin = evidenceOrigins[report.documented.origin];
    if (origin) section.append(node('p', t(origin), 'muted'));
    section.append(link(t('source'), report.documented.source), ' · ', node('bdi', report.documented.revision));
    output.append(section);
  }
}

function renderPairSummary() {
  const pairs = currentPairFindings(rows.map(row => row.chemical));
  const hazards = pairs.filter(pair => ['incompatible', 'reactive'].includes(pair.status)).length;
  const unknown = pairs.filter(pair => pair.status === 'unresolved').length;
  const container = $('report-pairs');
  container.replaceChildren();
  for (const [count, label] of [[hazards, 'pairFlags'], [unknown, 'pairPending']]) {
    if (!count) continue;
    const item = node('a', t(label, {count: number(count)}), label === 'pairFlags' ? 'pair-flag' : '');
    item.href = '#pairs';
    container.append(item);
  }
}

function reviewDate(value) {
  return new Intl.DateTimeFormat(locale, {dateStyle: 'medium', timeStyle: 'short'}).format(new Date(value));
}

function renderRecordNotice() {
  $('record-status').textContent = recordNotice ? t(recordNotice) : '';
  try { $('forget-record').hidden = !readSavedRecord(); }
  catch { $('forget-record').hidden = true; }
}

function notifyRecord(key) {
  recordNotice = key;
  renderRecordNotice();
}

function restoreReport() {
  let saved;
  try { saved = readSavedRecord(); }
  catch { notifyRecord('recordUnavailable'); return; }
  if (!saved) {
    notifyRecord('recordMissing');
    return;
  }
  const legacy = saved.version === 1;
  const previousRules = !legacy && saved.report.rulesVersion !== screeningVersion;
  rows = saved.rows.map(row => ({
    ...row, chemical: {...row.chemical}, id: legacy ? ++nextRow : row.id, rule: legacy ? '?' : row.rule
  }));
  nextRow = Math.max(nextRow, ...rows.map(row => row.id));
  sdsProducts.clear();
  for (const [key, product] of legacy ? [] : saved.products) {
    if (product) sdsProducts.set(key, product);
  }
  $('additive').checked = false;
  report = legacy || previousRules ? null : saved.report;
  setMixtureConditions(saved.report?.conditions);
  setDocumentedHazards(saved.report?.documented);
  setPairContext(saved.report?.pairContext);
  reference = null;
  lookupRecord = null;
  showError('');
  renderLanguage();
  notifyRecord(legacy ? 'legacyRestored' : previousRules ? 'previousRulesRestored' : 'recordRestored');
  $('report-title').focus();
}

function resultBasis(review) {
  return review.result ? 'basisCalculated' : 'basisUnassessed';
}

function componentReportText(part) {
  const name = part.name?.trim() || t('componentName');
  const cas = part.cas?.trim();
  if (!part.valid) return [name, cas && `CAS ${cas}`, t('compositionInvalid')].filter(Boolean).join(' · ');
  const low = componentPercent(part.low);
  const high = componentPercent(part.high);
  return [name, cas && `CAS ${cas}`, `${t('componentInProduct')} ${low === high ? low : `${low} – ${high}`}`,
    `${t('componentFinal')} ${compositionWeight(part)}`].filter(Boolean).join(' · ');
}

function reportText() {
  const ingredients = liveRows();
  const out = [t('brand'), t('report'), `${t('recordTime')}: ${reviewDate(report.reviewedAt)} (${report.reviewedAt})`, '', t('section2')];
  const {phase, ph, reserve, method, example} = report.conditions;
  out.push(`${t('rulesVersion')}: ${report.rulesVersion}`, t(resultBasis(report)), `CLP Annex VI · ${annexViVersion} · ${clpAnnexI}`);
  out.push(`${t('phaseLabel')}: ${t({aqueous: 'phaseAqueous', otherMass: 'phaseMass', gas: 'phaseGas'}[phase] || 'unknown')}`);
  if (phase === 'aqueous') {
    out.push(`${t('phLabel')}: ${ph || t('unknown')}`,
      `${t('reserveLabel')}: ${t({reviewed: 'reserveReviewed', relevant: 'reserveRelevant'}[reserve] || 'unknown')}`);
  }
  out.push(`${t('methodLabel')}: ${t({additive: 'methodAdditive', other: 'methodOther'}[method] || 'unknown')}`);
  if (example) out.push(t('demoScope'));
  if (report.result) {
    for (const [endpoint, raw, score] of [['skin', 'skinCorrosive', 'skinScore'], ['eye', 'eyeDamaging', 'eyeScore']]) {
      const code = report.result[endpoint];
      out.push(`${t(endpoint)}: ${code ? `${code} · ${hazards[code][langIndex()]}` : t('threshold')}`,
        t(endpoint + 'Formula', {raw: percent(report.result[raw]), weighted: number(report.result[score] / 1000)}));
    }
    out.push(t('methodLimits'), `${t('genericSource')}: ${clpAnnexI}`);
  } else {
    out.push(t(report.reason));
    for (const row of report.blocked || []) {
      out.push(localName(row.chemical));
      if (row.note) out.push(t(row.note));
      if (row.source) out.push(`${row.index || ''} ${row.source}`.trim());
    }
  }
  out.push('', t('section3'));
  for (const {chemical, units, skin, eye, id, kind, components, limitReview} of ingredients) {
    out.push(`${localName(chemical)} · ${percent(units)}`);
    if (chemical.cas) out.push(`CAS ${chemical.cas}`);
    if (chemical.cid) out.push(`CID ${chemical.cid} · ${pubchemRecord(chemical.cid)}`);
    out.push(`${t('ingredientKind')} · ${t(ingredientTypes[kind] || 'unknown')}`);
    if (kind === 'product') {
      const composition = productComposition(units, components);
      out.push(...composition.parts.map(componentReportText));
      out.push(t(composition.invalid ? 'compositionInvalid' : composition.complete ? 'compositionCovered' : 'compositionPartial'));
    }
    const endpointLabel = code => code === '?' ? t('unknown') : code || t('unclassified');
    out.push(`${t('skin')}: ${endpointLabel(skin)} · ${t('eye')}: ${skin === 'H314' ? 'H314' : endpointLabel(eye)}`);
    out.push(`${t('ruleLabel')}: ${t(report.ingredientRules[id])}`);
    if (limitReview?.trim()) out.push(`${t('limitReview')} · ${limitReview.trim()}`);
    const product = report.products.find(([key]) => key === sdsProductKey(chemical))?.[1];
    if (product) {
      for (const [field, label] of [['productName','recordProduct'], ['supplier','recordSupplier'], ['grade','recordGrade'], ['revision','recordRevision']]) {
        if (product[field]) out.push(`${t(label)}: ${product[field]}`);
      }
      if (product.url) out.push(`SDS: ${product.url}`);
    }
    if (!product?.url) out.push(t('recordSourceMissing'));
    if (chemical.source) out.push(`${t('supplier')}: ${chemical.source}`);
    out.push('');
  }
  out.push(t('pairTitle'), t('pairScope'));
  out.push(...pairContextReportLines(report.pairContext));
  for (const finding of report.pairs) out.push(...pairFindingReportLines(finding));
  out.push('', t('evidenceTitle'));
  const evidence = Object.entries(report.documented.values).filter(([, value]) => value);
  if (evidence.length) {
    for (const [key, value] of evidence) out.push(`${t(key)}: ${value}`);
    out.push(t(evidenceOrigins[report.documented.origin]), `${t('source')}: ${report.documented.source}`, `${t('evidenceRevision')}: ${report.documented.revision}`);
  } else {
    out.push(t('evidenceUnavailable'));
  }
  if (report.exposureLines?.[locale]?.length) out.push('', ...report.exposureLines[locale]);
  out.push('', t('notAssessedTitle'), t('notAssessed'));
  return out.join('\n') + '\n';
}

function openReference(chemical, section = 1, move = false) {
  if (!rows.some(row => row.chemical === chemical)) lookupRecord = chemical;
  reference = chemical;
  sectionIndex = section;
  renderReference();
  if (move) {
    $('sds-title').focus({preventScroll: true});
    $('sds').scrollIntoView({block: 'start'});
  }
}

function renderReference() {
  const choices = rows.map(row => row.chemical);
  if (lookupRecord && !choices.includes(lookupRecord)) choices.push(lookupRecord);
  reference = choices.includes(reference) ? reference : choices[0];
  const workspace = $('sds-workspace');
  workspace.replaceChildren();
  if (!reference) {
    sectionRun++;
    workspace.append(node('p', t('sdsEmpty'), 'empty-strip'));
    return;
  }
  const current = reference;
  const select = node('select');
  select.setAttribute('aria-label', t('selectReference'));
  choices.forEach((item, index) => {
    const rowIndex = rows.findIndex(row => row.chemical === item);
    const product = sdsProducts.get(sdsProductKey(item));
    const name = product?.productName || (rowIndex < 0 ? t('navSds') : t('productInstance', {number: number(rowIndex + 1)}));
    select.add(new Option(`${localName(item)} · ${name}`, index));
  });
  select.value = choices.indexOf(current);
  select.addEventListener('change', () => openReference(choices[Number(select.value)], sectionIndex));
  const main = node('div', '', 'sds-grid');
  const side = node('div', '', 'sds-index');
  side.append(select);
  const mobileSections = node('select', '', 'sds-mobile');
  mobileSections.setAttribute('aria-label', t('sectionNav'));
  const navigation = node('div', '', 'sds-buttons');
  navigation.setAttribute('role', 'group');
  navigation.setAttribute('aria-label', t('sectionNav'));
  sdsSections.forEach((section, index) => {
    mobileSections.add(new Option(`${number(index + 1)} · ${section[langIndex()]}`, index));
    const tab = button(section[langIndex()], 'sds-nav', () => {
      sectionIndex = index;
      showSection(current, content, navigation);
    });
    tab.prepend(node('span', number(index + 1), 'section-number'));
    navigation.append(tab);
  });
  const content = node('div', '', 'sds-content');
  mobileSections.value = sectionIndex;
  mobileSections.addEventListener('change', () => {
    sectionIndex = Number(mobileSections.value);
    showSection(current, content, navigation);
  });
  navigation.addEventListener('click', () => { mobileSections.value = sectionIndex; });
  side.append(mobileSections, navigation);
  main.append(side, content);
  workspace.append(main);
  showSection(current, content, navigation);
}

const sdsProducts = new Map();

function sdsProductKey(chemical) {
  const row = rows.find(item => item.chemical === chemical);
  return row ? `product:${row.id}` : null;
}

const sdsSupplierFields = [
  ['productName', 'sdsProductName'],
  ['supplier', 'sdsSupplier'],
  ['grade', 'sdsProductId'],
  ['revision', 'sdsRevision', 'date'],
  ['url', 'sdsExactUrl', 'url']
];

const sdsPairFields = [['sdsSec6', 'pairSdsSection6'], ['sdsSec7', 'pairSdsSection7'], ['sdsSec10', 'pairSdsSection10']];

function sdsProductEditor(chemical, onChange) {
  const key = sdsProductKey(chemical);
  const editor = node('details', '', 'sds-product');
  const heading = node('summary', t('supplierRecord'));
  const recordDetails = node('div', '', 'sds-product-summary');
  const form = node('form', '', 'sds-product-form');
  const fields = node('div', '', 'sds-product-fields');
  const feedback = node('p', '', 'muted');
  feedback.setAttribute('role', 'status');
  const inputs = new Map();
  const scenarioDetails = node('details', '', 'sds-scenario-details');
  scenarioDetails.append(node('summary', t('pairSdsSummary')));

  for (const [field, label, type = 'text'] of sdsSupplierFields) {
    const input = node('input');
    input.type = type;
    input.name = field;
    input.dir = type === 'text' ? 'auto' : 'ltr';
    input.maxLength = type === 'url' ? 2048 : 120;
    const item = node('label', t(label));
    item.append(input);
    fields.append(item);
    inputs.set(field, input);
  }
  for (const [field, label] of sdsPairFields) {
    const input = node('textarea');
    input.maxLength = 1000;
    input.dir = 'auto';
    input.rows = 2;
    const item = node('label', t(label));
    item.append(input);
    scenarioDetails.append(item);
    inputs.set(field, input);
  }
  const load = () => {
    const stored = sdsProducts.get(key);
    const enteredLink = chemical.cid ? '' : chemical.source || '';
    for (const [field, input] of inputs) {
      input.value = stored?.[field] || (field === 'url' ? enteredLink : '');
      input.setCustomValidity('');
    }
    recordDetails.replaceChildren();
    if (!stored) return;
    for (const [field, label] of sdsSupplierFields) {
      if (!stored[field]) continue;
      const value = field === 'url' && httpsLink(stored.url)
        ? link(t('exactSupplierSds'), httpsLink(stored.url))
        : node('bdi', stored[field]);
      const item = node('span', `${t(label)} · `);
      item.append(value);
      recordDetails.append(item);
    }
    if (sdsSupplierFields.some(([field]) => !stored[field])) {
      recordDetails.append(node('span', t('sdsSupplierPartial'), 'muted'));
    }
  };
  const remove = button(t('sdsRemoveSupplier'), 'button quiet', () => {
    sdsProducts.delete(key);
    load();
    feedback.textContent = t('sdsSupplierRemoved');
    onChange();
    document.dispatchEvent(new CustomEvent('sds-product-change', {detail: {key}}));
  });
  const save = node('button', t('sdsSaveSupplier'), 'button primary');
  save.type = 'submit';
  const actions = node('div', '', 'actions');
  actions.append(save, remove);
  inputs.get('url').addEventListener('input', () => inputs.get('url').setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const previous = sdsProducts.get(key);
    const record = Object.fromEntries([...inputs].map(([key, input]) => [key, input.value.trim()]));
    const url = httpsLink(record.url);
    if (record.url && !url) {
      const input = inputs.get('url');
      input.setCustomValidity(t('badUrl'));
      input.reportValidity();
      return;
    }
    record.url = url;
    const identityChanged = sdsSupplierFields.some(([field]) => (previous?.[field] || '') !== record[field]);
    if (previous && identityChanged) {
      for (const [field] of sdsPairFields) if (record[field] === previous[field]) record[field] = '';
    }
    if (Object.values(record).some(Boolean)) sdsProducts.set(key, record);
    else sdsProducts.delete(key);
    load();
    feedback.textContent = t('sdsSupplierSaved');
    onChange();
    document.dispatchEvent(new CustomEvent('sds-product-change', {detail: {key, identityChanged}}));
  });
  form.append(node('p', t('supplierRecordHint'), 'muted'), fields, scenarioDetails, actions, feedback);
  editor.append(heading, recordDetails, form);
  load();
  return editor;
}

function referenceLinks(chemical, section) {
  const links = node('div', '', 'links');
  const exact = httpsLink(sdsProducts.get(sdsProductKey(chemical))?.url);
  const supplierReference = httpsLink(chemical.source);
  if (exact) links.append(link(t('exactSupplierSds'), exact));
  if (supplierReference && supplierReference !== exact) {
    links.append(link(t('supplier'), supplierReference));
  }
  if (chemical.cid) {
    if (section?.[4]?.[0]) {
      links.append(link(t('sdsFullSection'), pubchemRecord(chemical.cid, section[4][0])));
    }
    links.append(link(t('originalRecord'), pubchemRecord(chemical.cid)),
      link(t('lcss'), `${pubchemRecord(chemical.cid)}#datasheet=lcss`));
  }
  return links;
}

async function showSection(chemical, content, navigation) {
  const run = ++sectionRun;
  const index = sectionIndex;
  const section = sdsSections[index];
  [...navigation.children].forEach((item, i) => {
    if (i === index) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  const body = node('div', '', 'annotations');
  body.setAttribute('aria-live', 'polite');
  const heading = node('h3', `${t('sectionSelect')} ${number(index + 1)} · ${section[langIndex()]}`);
  const links = referenceLinks(chemical, section);
  const editor = sdsProductKey(chemical)
    ? sdsProductEditor(chemical, () => links.replaceChildren(...referenceLinks(chemical, section).childNodes))
    : node('p', t('sdsLookupOnly'), 'muted');
  content.replaceChildren(ingredientIdentity(chemical), heading,
    node('p', section[2 + langIndex()], 'muted'), links,
    node('p', t('referenceOnly'), 'note'), editor, body);

  if (index === 0 || index === 2 || index === 8) {
    const properties = [chemical.formula && `${t('formula')} · ${chemical.formula}`, chemical.mw && `${t('mw')} · ${chemical.mw} g/mol`].filter(Boolean);
    if (properties.length) content.insertBefore(node('p', properties.join(' | '), 'muted property-line'), body);
  }
  if (!chemical.cid) {
    body.append(node('p', t('manualData'), 'empty-strip'));
    return;
  }
  body.append(node('p', t('loading'), 'empty-strip'));
  const data = await sectionData(chemical.cid, section[4]);
  if (run !== sectionRun) return;
  body.replaceChildren();
  if (data.failed) {
    const notice = node('div', '', 'finding');
    notice.append(node('p', t(data.failed === section[4].length ? 'loadError' : 'partial')), button(t('retry'), 'button quiet', () => showSection(chemical, content, navigation)));
    body.append(notice);
  }
  if (!data.groups.length && index !== 7) {
    if (!data.failed) body.append(node('p', t('noData'), 'empty-strip'));
    return;
  }
  if (data.groups.length) body.append(node('p', t('originalLanguage'), 'muted excerpt-note'));
  if (index === 7) {
    renderExposure(body, data.groups, chemical.cid);
    return;
  }
  const critical = [3, 4, 5, 9].includes(index);
  const groups = index === 9
    ? [...data.groups].sort((a, b) => Number(/incompatibilit/i.test(b.section)) - Number(/incompatibilit/i.test(a.section)))
    : data.groups;
  appendAnnotationGroups(body, groups, chemical.cid, critical, true);
  if (!critical) body.append(node('p', t('displayRows'), 'muted excerpt-note'));
}

function appendAnnotationGroups(body, groups, cid, full, openFirst = false) {
  groups.slice(0, 18).forEach((group, index) => body.append(annotationCard(group, cid, openFirst && index === 0, full)));
  if (groups.length <= 18) return;
  const extra = node('details', '', 'annotation sds-more');
  extra.append(node('summary', t('sdsMoreSources', {count: number(groups.length - 18)})));
  extra.addEventListener('toggle', () => {
    if (!extra.open || extra.childElementCount > 1) return;
    extra.append(...groups.slice(18).map(group => annotationCard(group, cid, false, full)));
  });
  body.append(extra);
}

function renderExposure(body, groups, cid) {
  const limits = node('section', '', 'exposure-block');
  limits.append(node('h4', t('exposureLimits')), node('p', t('exposureLimitsIntro'), 'muted'));
  const list = node('ul', '', 'exposure-list');
  const limitCards = new Map();
  const incomplete = new Map();
  const routine = [];
  const emergency = [];
  const remaining = [];

  for (const group of groups) {
    if (exposureLimitHeads.has(group.section)) {
      for (const entry of group.entries) {
        const source = group.url || pubchemRecord(cid, group.section);
        const sourceName = group.name || group.section;
        for (const value of entry.text) {
          const parsed = parseOelEntry(group, entry, value);
          if (parsed.incomplete) incomplete.set(source, sourceName);
          for (const limit of parsed.rows) {
            const key = oelGroupKey(limit, source, value);
            let card = limitCards.get(key);
            if (!card) {
              const row = node('li', '', 'exposure-value');
              const amount = limit.measurements.map(({value, unit, qualifier}) =>
                value + ' ' + unit + (qualifier ? ' (' + qualifier + ')' : '')).join(' · ');
              const valueText = node('p', amount, 'exposure-amount');
              valueText.dir = 'ltr';
              valueText.lang = 'en';
              const period = limit.period ? t('oelPeriod', {period: limit.period}) : t(limit.periodKey);
              row.append(node('p', t(limit.kind), 'exposure-type'), valueText,
                node('p', t(limit.authority), 'exposure-authority'), node('p', period, 'muted'));
              const skin = node('p', t('oelSkin'), 'exposure-skin');
              skin.hidden = true;
              row.append(skin);
              const original = node('details', '', 'exposure-original');
              original.append(node('summary', t('oelOriginalLimit')));
              if (limit.edition) row.append(node('p', t('oelSourceEdition', {edition: limit.edition}), 'muted'));
              row.append(original);
              list.append(row);
              card = {skin, original, sources: new Set()};
              limitCards.set(key, card);
            }
            if (limit.skin) card.skin.hidden = false;
            const sourceKey = JSON.stringify([source, entry.label, value]);
            if (card.sources.has(sourceKey)) continue;
            card.sources.add(sourceKey);
            const note = node('div', '', 'oel-source-record');
            note.append(link(sourceName, source));
            if (entry.label) {
              const label = node('p', entry.label, 'exposure-label');
              label.dir = 'auto';
              note.append(label);
            }
            const originalText = node('p', value, 'exposure-label');
            originalText.dir = 'auto';
            note.append(originalText);
            if (!limit.edition) note.append(node('p', t('oelNoEdition'), 'muted'));
            card.original.append(note);
          }
        }
      }
      continue;
    }
    if (group.section === 'Threshold Limit Values (TLV)') continue;
    if (/emergency|IDLH|respirator recommendations|acute exposure guideline|protective action criteria/i.test(group.section) ||
        /Emergency Response Guidebook/i.test(group.name) ||
        group.entries.some(entry => /\b(?:firefighters?|fire-fighting|emergency|SCBA|IDLH)\b/i.test(`${entry.label || ''} ${entry.text.join(' ')}`))) {
      emergency.push(group);
    } else if (/personal protective equipment|prevention|engineering control/i.test(group.section)) {
      routine.push(group);
    } else {
      remaining.push(group);
    }
  }

  limits.append(list.children.length ? list : node('p', t('oelUiNoValue'), 'empty-strip'));
  if (incomplete.size) {
    const unresolved = node('div', '', 'note');
    const sources = node('div', '', 'links');
    for (const [url, label] of incomplete) sources.append(link(label, url));
    unresolved.append(node('p', t('oelUiIncomplete')), sources);
    limits.append(unresolved);
  }
  const iran = node('p', t('oelLocalIran'), 'note');
  iran.append(' ', link(t('oelIranLink'), iranOelReference));
  limits.append(iran);
  body.append(limits);

  const ppe = node('section', '', 'exposure-block');
  ppe.append(node('h4', t('exposurePpe')), node('p', t('exposurePpeNote'), 'muted'));
  appendAnnotationGroups(ppe, routine, cid, true);
  body.append(ppe);

  for (const [entries, label, note] of [
    [emergency, 'exposureEmergency', 'exposureEmergencyNote'],
    [remaining, 'exposureOther', '']
  ]) {
    if (!entries.length) continue;
    const block = node('details', '', 'exposure-block exposure-disclosure');
    block.append(node('summary', t(label)));
    if (note) block.append(node('p', t(note), 'muted'));
    appendAnnotationGroups(block, entries, cid, true);
    body.append(block);
  }
}

function annotationCard(group, cid, open, full = false) {
  const card = node('details', '', 'annotation');
  card.open = open;
  const title = node('summary');
  title.append(node('span', group.section), node('small', group.name || 'PubChem', 'muted'));
  title.lang = 'en';
  title.dir = 'ltr';
  card.append(title);
  const details = node('div', '', 'annotation-body');
  for (const entry of group.entries) {
    if (entry.label) details.append(node('strong', entry.label, 'annotation-label'));
    if (entry.icons.length) {
      const icons = node('div', '', 'ghs-icons');
      entry.icons.forEach(({url,label}) => {
        const image = node('img');
        image.src = url;
        image.alt = label;
        image.loading = 'lazy';
        icons.append(image);
      });
      details.append(icons);
    }
    const texts = full ? entry.text : entry.text.slice(0, 6);
    for (const text of texts) {
      const excerpt = node('p', !full && text.length > 700 ? text.slice(0, 700) + '…' : text, 'excerpt');
      excerpt.lang = 'en';
      excerpt.dir = 'auto';
      details.append(excerpt);
      const code = text.match(/^(EUH\d{3}|H\d{3})\b/)?.[0];
      if (locale === 'fa' && code && hazards[code]) details.append(node('p', hazards[code][1], 'translation'));
    }
  }
  const sourceLink = link(`${t('source')} · ${group.name || 'PubChem'}`, group.url || pubchemRecord(cid, group.section));
  details.append(sourceLink);
  card.append(details);
  return card;
}

function renderPairs() {
  const box = $('pair-results');
  box.replaceChildren();
  if (!rows.length) setPairContext(null);
  if (rows.length < 2) {
    box.append(node('p', t('pairsEmpty'), 'empty-strip'));
    return;
  }

  const chemicals = rows.map(row => row.chemical);
  const grid = node('div', '', 'pairs-grid');
  const refreshFindings = () => {
    const context = getPairContext();
    const scenarioSection = pairScenarios[context.scenario]?.section;
    const findings = currentPairFindings(chemicals, context);
    grid.replaceChildren();
    for (const {a, b, status, evidence, reason, identity, productReview} of findings) {
      const card = node('article', '', 'pair-card ' + status);
      const names = node('h3');
      names.append(node('bdi', localName(a)), ' + ', node('bdi', localName(b)));
      const description = evidence ? evidence.description[langIndex()] : t(reason);
      card.append(node('span', t(status), 'badge'), names, node('p', description, 'muted'));
      const actions = node('div', '', 'links');
      if (evidence) {
        card.append(node('p', `${t('pairEvidenceScope')} · ${t(evidence.scope)}`, 'muted pair-evidence-scope'));
        actions.append(link(`${t('source')} · ${evidence.source}`, evidence.url));
      }
      for (const item of identity) {
        if (item.url) {
          const provenance = node('p', t('pairIdentityVerified', {cas: item.cas}), 'pair-identity-source muted');
          provenance.append(' · ', link(t('exactSupplierSds'), item.url));
          card.append(provenance);
        }
      }
      for (const item of [a, b]) {
        const name = localName(item);
        if (scenarioSection) {
          actions.append(button(t(scenarioSection, {name}), 'mini-link',
            () => openReference(item, scenarioSection === 'section6' ? 5 : 6, true)));
        }
        actions.append(button(t('section10', {name}), 'mini-link', () => openReference(item, 9, true)));
      }
      card.append(actions);
      if (productReview) card.append(renderPairProductReview(productReview));
      grid.append(card);
    }
    renderPairSummary();
  };
  const identityReview = renderPairIdentityReview(chemicals, refreshFindings);
  const sources = node('div', '', 'links pair-method-sources');
  for (const [label, url] of pairMethodSources) sources.append(link(t(label), url));
  box.append(node('p', t('pairScope'), 'note'), sources, renderPairContext(refreshFindings));
  if (chemicals.length > 2) box.append(node('p', t('pairMulti'), 'note'));
  if (identityReview) box.append(identityReview);
  box.append(grid);
  refreshFindings();
}

function openPicker(target = null) {
  pickerTarget = target;
  searchRun++;
  searchState = {};
  $('search-form').reset();
  $('manual-form').reset();
  $('manual-error').hidden = true;
  $('picker').querySelector('.manual').open = false;
  renderSearch();
  $('picker').showModal();
  $('query').focus();
}

function selectChemical(chemical) {
  if (pickerTarget === 'reference') {
    $('picker').close();
    openReference(chemical, 1, true);
  } else if (addChemical(chemical, pickerTarget)) {
    $('picker').close();
    $('rows').querySelector(`[data-row="${pickerTarget ?? nextRow}"] input`)?.focus();
  } else {
    searchState = {...searchState, error: 'duplicate'};
    renderSearch();
  }
}

async function search(query) {
  const run = ++searchRun;
  searchState = {message: 'loading'};
  renderSearch();
  try {
    const results = await searchCompounds(query);
    if (run === searchRun) searchState = results;
  } catch {
    if (run === searchRun) searchState = {message: 'loadError'};
  }
  if (run === searchRun) renderSearch();
}

function renderSearch() {
  const output = $('search-output');
  output.replaceChildren();
  if (searchState.error) output.append(node('p', t(searchState.error), 'error'));
  if (searchState.message) output.append(node('p', t(searchState.message), 'empty-strip'));
  if (searchState.notice) output.append(node('p', t(searchState.notice), 'note'));
  if (searchState.chemicals?.length) {
    searchState.chemicals.forEach(chemical => {
      const result = button('', 'pick-result', () => selectChemical(chemical));
      const identity = ingredientIdentity(chemical);
      if (chemical.casOptions?.length) {
        identity.append(node('small', t('casOptionsLabel'), 'muted'),
          technical(`CAS ${chemical.casOptions.join(' · ')}`, 'small'));
      }
      result.append(identity, node('span', '＋', 'pick-plus'));
      output.append(result);
    });
  } else if (searchState.suggestions?.length) {
    output.append(node('p', t('suggestions'), 'muted'));
    searchState.suggestions.forEach(name => output.append(button(name, 'pick-result', () => {
      $('query').value = name;
      search(name);
    })));
  } else if (searchState.chemicals || searchState.suggestions) output.append(node('p', t('noMatch'), 'empty-strip'));
}

$('language').addEventListener('click', () => {
  locale = locale === 'fa' ? 'en' : 'fa';
  try { localStorage.setItem('chemical-project-language', locale); } catch {}
  renderLanguage();
});
$('add').addEventListener('click', () => openPicker());
$('lookup').addEventListener('click', () => openPicker('reference'));
$('close-picker').addEventListener('click', () => $('picker').close());
$('picker').addEventListener('close', () => { searchRun++; });
$('search-form').addEventListener('submit', event => {
  event.preventDefault();
  const query = normalizedDigits($('query').value.trim());
  if (query) search(query);
});
$('manual-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('manual-name').value.trim();
  const cas = normalizedSearch($('manual-cas').value).replace(/\s+/g, '');
  if (cas && !isValidCas(cas)) {
    $('manual-error').textContent = t('invalidCas');
    $('manual-error').hidden = false;
    $('manual-cas').focus();
    return;
  }
  const raw = $('manual-url').value.trim();
  const source = raw ? httpsLink(raw) : '';
  $('manual-error').hidden = !raw || Boolean(source);
  if (raw && !source) {
    $('manual-error').textContent = t('badUrl');
    return;
  }
  if (name) selectChemical({name, source, cas});
});
$('additive').addEventListener('change', clearReview);
$('save-record').addEventListener('click', () => {
  if (!report) return;
  try {
    storeRecord({version: 2, rows, products: report.products, report});
    notifyRecord('recordSaved');
  } catch { notifyRecord('recordUnavailable'); }
});
$('restore-record').addEventListener('click', restoreReport);
$('forget-record').addEventListener('click', () => {
  try {
    localStorage.removeItem(recordKey);
    notifyRecord('recordForgotten');
    $('restore-record').focus();
  } catch { notifyRecord('recordUnavailable'); }
});
$('export-record').addEventListener('click', () => {
  if (report) downloadReport(reportText(), report.reviewedAt);
});
document.addEventListener('sds-product-change', event => {
  const {key, identityChanged = true} = event.detail;
  const changedRows = rows.filter(row => sdsProductKey(row.chemical) === key);
  if (changedRows.length) {
    if (identityChanged) {
      changedRows.forEach(row => { row.rule = '?'; row.limitReview = ''; });
      formulationChanged();
      renderRows();
      invalidateReview();
    } else {
      clearReview();
    }
    renderPairs();
    renderPairSummary();
  }
});
document.addEventListener('pair-context-change', clearReview);
document.addEventListener('exposure-review-change', clearReview);
$('calc-options').addEventListener('input', event => {
  if (!event.target.id.startsWith('mixture-')) return;
  invalidateExample();
  updateConditionVisibility();
  invalidateReview();
});
$('hazard-evidence').addEventListener('input', clearReview);
$('example').addEventListener('click', () => {
  sdsProducts.clear();
  reference = null;
  lookupRecord = null;
  rows = [[starter[0], '10'], [starter[1], '5'], [starter[2], '85']].map(([chemical, amount]) =>
    ({id: ++nextRow, chemical: {...chemical}, amount, skin: chemical.skin, eye: chemical.eye, rule: 'generic', kind: 'substance'}));
  setMixtureConditions({phase: 'aqueous', ph: '7', reserve: 'reviewed', method: 'additive', example: true});
  clearDocumentedHazards();
  setPairContext();
  refreshMixture();
});
$('reset').addEventListener('click', () => {
  rows = [];
  sdsProducts.clear();
  lookupRecord = null;
  reference = null;
  setMixtureConditions();
  clearDocumentedHazards();
  setPairContext();
  refreshMixture();
});
$('mixture').addEventListener('submit', event => {
  event.preventDefault();
  const ingredients = liveRows();
  if (ingredients.length < 2) return showError('minimum');
  const invalid = ingredients.find(item => item.units === null);
  if (invalid) {
    for (const row of rows) row.touched = true;
    updateComposition();
    showError('invalidPercent');
    $('rows').querySelector(`[data-row="${invalid.id}"] input`).focus();
    return;
  }
  if (ingredients.reduce((sum, item) => sum + item.units, 0) !== 100000) return showError('invalidTotal');
  const documented = documentedHazards();
  if (Object.values(documented.values).some(Boolean) && (!Object.hasOwn(evidenceOrigins, documented.origin) || !documented.source || !documented.revision)) {
    $('hazard-evidence').open = true;
    return showError('evidenceIncomplete');
  }
  const conditions = mixtureConditions();
  const pairContext = getPairContext();
  report = {
    ...screenDecision(ingredients, $('additive').checked, conditions),
    reviewedAt: new Date().toISOString(),
    rulesVersion: screeningVersion,
    conditions,
    documented,
    products: rows.map(row => [sdsProductKey(row.chemical), sdsProducts.get(sdsProductKey(row.chemical))]).filter(([, product]) => product),
    pairs: currentPairFindings(rows.map(row => row.chemical), pairContext),
    pairContext,
    ingredientRules: Object.fromEntries(rows.map(row => [row.id, knownLimit(row.chemical, row.limitReview) ? 'ruleKnown' :
      row.rule === 'generic' ? 'ruleGeneric' : row.rule === 'specific' ? 'ruleSpecific' : 'unknown'])),
    exposureLines: Object.fromEntries(['fa', 'en'].map(language => [language,
      window.OccupationalExposure?.reportLines(language) || []]))
  };
  if (report.reason) $('calc-options').open = true;
  showError('');
  renderReport(ingredients);
  $('report-title').focus();
});

renderLanguage();
