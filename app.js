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

const colors = ['#15917a', '#77ac37', '#8572bb', '#3582a3', '#d68c31', '#ba6073'];
const langIndex = () => Number(locale === 'fa');
const t = (key, values = {}) => ui[key][langIndex()].replace(/\{(\w+)\}/g, (_, name) => values[name]);
const localName = item => (locale === 'fa' && item.fa) || item.name;
const number = value => new Intl.NumberFormat(locale, {maximumFractionDigits: 3}).format(value);
const percent = units => new Intl.NumberFormat(locale, {style: 'percent', maximumFractionDigits: 3}).format(units / 100000);
const same = (a, b) => a.cid && b.cid ? a.cid === b.cid : a.name.trim().toLowerCase() === b.name.trim().toLowerCase();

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
  renderQuick();
  renderRows();
  updateComposition();
  renderReference();
  renderPairs();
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
  const classification = {chemical: item, skin: item.skin ?? '?', eye: item.eye ?? '?'};
  if (row) Object.assign(row, classification);
  else rows.push({id: ++nextRow, amount: '', ...classification});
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
}

function ingredientIdentity(chemical) {
  const group = node('div', '', 'identity');
  group.append(node('strong', localName(chemical)));
  const id = [chemical.cas && `CAS ${chemical.cas}`, chemical.cid && `CID ${chemical.cid}`, chemical.formula]
    .filter(Boolean).join(' · ');
  if (id) group.append(technical(id, 'small'));
  return group;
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
    field.maxLength = 7;
    field.placeholder = '0';
    field.dir = 'ltr';
    field.value = row.amount;
    field.setAttribute('aria-label', `${t('weight')} · ${localName(chemical)}`);
    field.addEventListener('input', () => { row.amount = field.value; clearReview(); });
    label.append(field);
    const references = node('div', '', 'row-links');
    references.append(
      button('SDS', 'mini-link', () => openReference(chemical, 1, true)),
      button(t('change'), 'mini-link', () => openPicker(id))
    );
    references.firstChild.setAttribute('aria-label', t('openSds', {name: localName(chemical)}));
    const remove = button('×', 'button icon remove', () => {
      const index = rows.indexOf(row);
      rows.splice(index, 1);
      refreshMixture();
      ($('rows').children[index]?.querySelector('input') || $('add')).focus();
    });
    remove.setAttribute('aria-label', t('remove', {name: localName(chemical)}));
    item.append(color, ingredientIdentity(chemical), label, remove, references);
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
        if (endpoint === 'skin') group.querySelectorAll('select')[1].disabled = row.skin === 'H314';
        $('additive').checked = false;
        clearReview();
      });
      label.append(select);
      return label;
    };
    group.append(node('strong', localName(row.chemical)), createField('skin', ['H314','H315']), createField('eye', ['H318','H319']));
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

function liveRows() {
  return rows.map(row => ({...row, units: percentageUnits(row.amount)}));
}

function updateComposition() {
  const ingredients = liveRows();
  const total = ingredients.reduce((sum, item) => sum + (Number.isFinite(item.units) ? item.units : 0), 0);
  $('total').textContent = `${percent(total)} / ${percent(100000)}`;
  $('total-box').classList.toggle('over', total > 100000);
  $('progress').value = Math.min(total, 100000) / 1000;
  $('balance').textContent = total === 100000 ? t('complete') : t(total > 100000 ? 'excess' : 'remaining', {value: percent(Math.abs(100000 - total))});
  showError(errorKey);
  renderReport(ingredients);
}

function renderChart(ingredients) {
  const card = node('div', '', 'chart-card');
  const values = ingredients.map(item => Number.isFinite(item.units) ? item.units : 0);
  const sum = values.reduce((a, b) => a + b, 0);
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
  if (!sum) ring.classList.add('ring-empty');
  ring.setAttribute('aria-hidden', 'true');
  const center = node('div', '', 'chart-center');
  center.append(node('strong', percent(sum)), node('span', t('chart')));
  ring.append(center);
  const details = node('div', '', 'chart-info');
  if (ingredients.length) {
    const list = node('ul');
    ingredients.forEach(({chemical}, index) => {
      const item = node('li');
      const swatch = node('span', '', 'swatch');
      swatch.style.background = colors[index % colors.length];
      item.append(swatch, node('span', localName(chemical)), node('bdi', percent(values[index])));
      list.append(item);
    });
    details.append(list);
  } else details.append(node('p', t('chartEmpty'), 'muted'));
  card.append(ring, details);
  return card;
}

function renderReport(ingredients) {
  $('report-status').textContent = t(report ? (report.result ? 'screened' : 'review') : 'awaiting');
  const output = $('report');
  output.replaceChildren(renderChart(ingredients));
  if (!report) return;

  output.append(node('h3', t('section2'), 'block-title'));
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
  } else output.append(node('p', t(report.reason), 'finding'));
  output.append(node('h3', t('section3'), 'block-title'));
  for (const row of ingredients) {
    const item = node('div', '', 'report-ingredient');
    item.append(node('strong', localName(row.chemical)), node('bdi', percent(row.units)),
      button('SDS', 'mini-link', () => openReference(row.chemical, 1, true)));
    item.lastChild.setAttribute('aria-label', t('openSds', {name: localName(row.chemical)}));
    output.append(item);
  }
}

function openReference(chemical, section = 1, move = false) {
  if (!rows.some(row => same(row.chemical, chemical))) lookupRecord = chemical;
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
  if (lookupRecord && !choices.some(item => same(item, lookupRecord))) choices.push(lookupRecord);
  reference = choices.find(item => reference && same(item, reference)) || choices[0];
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
  choices.forEach((item, index) => select.add(new Option(localName(item), index)));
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

function referenceLinks(chemical) {
  const links = node('div', '', 'links');
  if (chemical.source) links.append(link(t('supplier'), chemical.source));
  if (chemical.cid) links.append(link(t('originalRecord'), pubchemRecord(chemical.cid)),
    link(t('lcss'), `${pubchemRecord(chemical.cid)}#datasheet=lcss`));
  return links;
}

async function showSection(chemical, content, navigation) {
  const run = ++sectionRun;
  const section = sdsSections[sectionIndex];
  [...navigation.children].forEach((item, i) => {
    if (i === sectionIndex) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  const body = node('div', '', 'annotations');
  body.setAttribute('aria-live', 'polite');
  const heading = node('h3', `${t('sectionSelect')} ${number(sectionIndex + 1)} · ${section[langIndex()]}`);
  content.replaceChildren(ingredientIdentity(chemical), heading,
    node('p', section[2 + langIndex()], 'muted'), referenceLinks(chemical),
    node('p', t('referenceOnly'), 'note'), body);

  if (sectionIndex === 0 || sectionIndex === 2 || sectionIndex === 8) {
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
  if (!data.groups.length) {
    if (!data.failed) body.append(node('p', t('noData'), 'empty-strip'));
    return;
  }
  body.append(node('p', t('originalLanguage'), 'muted excerpt-note'));
  const shown = data.groups.slice(0, 18);
  shown.forEach((group, index) => body.append(annotationCard(group, chemical.cid, index === 0)));
  body.append(node('p', t('displayRows'), 'muted excerpt-note'));
}

function annotationCard(group, cid, open) {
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
    const texts = entry.text.slice(0, 6);
    for (const text of texts) {
      const excerpt = node('p', text.length > 700 ? text.slice(0, 700) + '…' : text, 'excerpt');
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
  if (rows.length < 2) {
    box.append(node('p', t('pairsEmpty'), 'empty-strip'));
    return;
  }

  const entries = [];
  rows.forEach((row, index) => rows.slice(index + 1).forEach(other => {
    const a = row.chemical;
    const b = other.chemical;
    const key = [a.cid, b.cid].sort((first, second) => first - second).join(':');
    entries.push({a, b, data: evidence[key]});
  }));
  const priority = {incompatible: 0, limited: 1, unresolved: 2};
  const grid = node('div', '', 'pairs-grid');
  for (const {a, b, data} of entries.sort((x, y) => priority[x.data?.[0] || 'unresolved'] - priority[y.data?.[0] || 'unresolved'])) {
    const kind = data?.[0] || 'unresolved';
    const card = node('article', '', 'pair-card ' + kind);
    const names = node('h3');
    names.append(node('bdi', localName(a)), ' + ', node('bdi', localName(b)));
    const actions = node('div', '', 'links');
    if (data) actions.append(link(t('source'), data[3]));
    [a,b].forEach(item => actions.append(button(t('section10', {name: localName(item)}), 'mini-link',
      () => openReference(item, 9, true))));
    card.append(node('span', t(kind), 'badge'), names, node('p', data ? data[1 + langIndex()] : t('unresolvedDetail'), 'muted'), actions);
    grid.append(card);
  }
  box.append(node('p', t('pairScope'), 'note'), grid);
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
  if (searchState.chemicals?.length) {
    searchState.chemicals.forEach(chemical => {
      const result = button('', 'pick-result', () => selectChemical(chemical));
      result.append(ingredientIdentity(chemical), node('span', '＋', 'pick-plus'));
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
  const raw = $('manual-url').value.trim();
  const source = raw ? httpsLink(raw) : '';
  $('manual-error').hidden = !raw || Boolean(source);
  if (raw && !source) {
    $('manual-error').textContent = t('badUrl');
    return;
  }
  if (name) selectChemical({name, source});
});
$('additive').addEventListener('change', clearReview);
$('example').addEventListener('click', () => {
  rows = [[starter[0], '10'], [starter[1], '5'], [starter[2], '85']].map(([chemical, amount]) =>
    ({id: ++nextRow, chemical, amount, skin: chemical.skin, eye: chemical.eye}));
  refreshMixture();
});
$('reset').addEventListener('click', () => { rows = []; lookupRecord = null; refreshMixture(); });
$('mixture').addEventListener('submit', event => {
  event.preventDefault();
  const ingredients = liveRows();
  if (ingredients.length < 2) return showError('minimum');
  if (ingredients.some(item => !Number.isInteger(item.units) || item.units <= 0 || item.units >= 100000)) {
    return showError('invalidPercent');
  }
  if (ingredients.reduce((sum, item) => sum + item.units, 0) !== 100000) return showError('invalidTotal');
  const incomplete = ingredients.some(item => item.skin === '?' || (item.eye === '?' && item.skin !== 'H314'));
  const reason = incomplete ? 'needCodes' : $('additive').checked ? '' : 'needConfirm';
  report = reason ? {reason} : {result: assess(ingredients)};
  if (reason) $('calc-options').open = true;
  showError('');
  renderReport(ingredients);
  $('report-title').focus();
});

renderLanguage();
