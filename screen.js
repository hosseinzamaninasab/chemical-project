'use strict';

function normalizedDigits(value) {
  return value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15)).replace('٫', '.');
}

function percentageUnits(value) {
  const normalized = normalizedDigits(value.trim()).replace(/\s*[%٪]$/, '');
  if (!/^(?:\d+(?:[.,]\d{1,3})?|[.,]\d{1,3})$/.test(normalized)) return NaN;
  return Math.round(Number(normalized.replace(',', '.')) * 1000);
}

const clpAnnexI = 'https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A02008R1272-20260701';
const clpAnnexVI = 'https://eur-lex.europa.eu/eli/reg/2018/669/oj/eng';
const screeningVersion = '2026-12-04.1';
const annexViVersion = '2026-07-01';
const specificLimits = typeof module === 'undefined' ? annexViSkinEyeLimits : require('./clp-scl.js');
const commonSpecificLimits = [
  {cid: 14798, index: '011-002-00-6', names: /^(?:sodium hydroxide|caustic soda|سدیم هیدروکسید|سود سوزآور)$/i, note: 'sodiumLimit'},
  {cid: 14797, index: '019-002-00-8', names: /^(?:potassium hydroxide|caustic potash|پتاسیم هیدروکسید|هیدروکسید پتاسیم)$/i, note: 'potassiumLimit'},
  {cid: 176, index: '607-002-00-6', names: /^(?:acetic acid|glacial acetic acid|اسید استیک)$/i},
  {cid: 313, index: '017-002-00-2', names: /^(?:hydrochloric acid|hydrogen chloride|اسید هیدروکلریک|هیدروژن کلرید)$/i},
  {cid: 1118, index: '016-020-00-8', names: /^(?:sulphuric acid|sulfuric acid|اسید سولفوریک)$/i},
  {cid: 784, index: '008-003-00-9', names: /^(?:hydrogen peroxide|هیدروژن پراکسید|آب اکسیژنه)$/i},
  {cid: 944, index: '007-030-00-3', names: /^(?:nitric acid|اسید نیتریک)$/i},
  {cid: 1004, index: '015-011-00-6', names: /^(?:phosphoric acid|اسید فسفریک)$/i}
];

function knownLimit({cid, cas, name, fa}, review = '') {
  const normalize = value => String(value || '').normalize('NFKC').replace(/[\s\u200c]+/g, ' ').trim();
  const common = commonSpecificLimits.find(entry => entry.cid === Number(cid) ||
    entry.names.test(normalize(name)) || entry.names.test(normalize(fa)));
  const normalizedCas = normalizedDigits(normalize(cas)).replace(/[‐‑‒–—−]/g, '-');
  const indexes = normalizedDigits(normalize(review)).match(/\b\d{3}-\d{3}-\d{2}-\d\b/g) || [];
  const matches = specificLimits.filter(([index, , numbers]) =>
    index === common?.index || indexes.includes(index) || (normalizedCas && numbers.split(' ').includes(normalizedCas)));
  if (!matches.length) return null;
  const [index, page] = matches[0];
  const note = commonSpecificLimits.find(entry => entry.index === index)?.note;
  return {index, source: `${clpAnnexI}#page=${page}`, note};
}

function productComposition(productUnits, components = []) {
  const parts = components.map(component => {
    const low = percentageUnits(component.low || '');
    const high = component.high?.trim() ? percentageUnits(component.high) : low;
    const valid = Boolean(component.name?.trim()) && low >= 0 && high > 0 && high <= 100000 && low <= high;
    return {
      ...component, valid,
      low, high,
      finalLow: valid && productUnits !== null ? productUnits * low / 100000 : null,
      finalHigh: valid && productUnits !== null ? productUnits * high / 100000 : null
    };
  });
  const min = parts.reduce((sum, item) => sum + item.low, 0);
  const max = parts.reduce((sum, item) => sum + item.high, 0);
  const invalid = parts.some(part => !part.valid) || min > 100000;
  return {parts, invalid, complete: !invalid && min <= 100000 && max >= 100000, ranges: parts.some(part => part.low !== part.high)};
}

function screenDecision(rows, confirmed, conditions = {}) {
  const blocked = rows.map(row => ({row, limit: knownLimit(row.chemical, row.limitReview)}))
    .filter(({row, limit}) => row.rule === 'specific' || limit);
  if (blocked.length) return {reason: 'blockedSpecific', blocked: blocked.map(({row, limit}) =>
    ({chemical: row.chemical, source: limit?.source, index: limit?.index, note: limit?.note}))};
  if (!conditions.example && rows.some(row => !['substance', 'product'].includes(row.kind))) return {reason: 'ingredientKindRequired'};
  if (rows.some(row => row.kind === 'product' && productComposition(row.units, row.components).invalid)) {
    return {reason: 'compositionInvalid'};
  }
  if (rows.some(row => row.kind === 'product')) return {reason: 'commercialReview'};
  if (conditions.phase === 'gas') return {reason: 'gasOutsideScope'};
  if (!['aqueous', 'otherMass'].includes(conditions.phase)) return {reason: 'phaseRequired'};
  if (conditions.phase === 'aqueous') {
    const ph = parseMixturePh(conditions.ph);
    if (ph === null) return {reason: 'phRequired'};
    if (ph <= 2 || ph >= 11.5 || conditions.reserve === 'relevant') return {reason: 'extremePhReview'};
    if (conditions.reserve !== 'reviewed') return {reason: 'reserveRequired'};
  }
  if (conditions.method === 'other') return {reason: 'otherMethod'};
  if (conditions.method !== 'additive') return {reason: 'methodRequired'};
  if (rows.some(row => row.rule !== 'generic')) return {reason: 'checkLimits'};
  if (!conditions.example && rows.some(row => !row.evidence)) return {reason: 'sdsEvidenceRequired'};
  if (!conditions.example && rows.some(row => !row.limitReview?.trim())) return {reason: 'limitReviewRequired'};
  if (rows.some(row => row.skin === '?' || (row.skin !== 'H314' && row.eye === '?'))) return {reason: 'needCodes'};
  if (!confirmed) return {reason: 'needConfirm'};
  return {result: assess(rows)};
}

function parseMixturePh(input) {
  const value = normalizedDigits(String(input ?? '').trim()).replace(',', '.');
  if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return null;
  const ph = Number(value);
  return Number.isFinite(ph) ? ph : null;
}

function assess(rows) {
  let skinCorrosive = 0;
  let skinIrritant = 0;
  let eyeDamaging = 0;
  let eyeIrritant = 0;
  for (const {units, skin, eye} of rows) {
    if (skin === 'H314') skinCorrosive += units;
    else if (skin === 'H315') skinIrritant += units;
    if (skin === 'H314' || eye === 'H318') eyeDamaging += units;
    else if (eye === 'H319') eyeIrritant += units;
  }
  const skinScore = 10 * skinCorrosive + skinIrritant;
  const eyeScore = 10 * eyeDamaging + eyeIrritant;
  return {
    skin: skinCorrosive >= 5000 ? 'H314' : skinScore >= 10000 ? 'H315' : null,
    eye: eyeDamaging >= 3000 ? 'H318' : eyeScore >= 10000 ? 'H319' : null,
    skinCorrosive, skinScore, eyeDamaging, eyeScore
  };
}

if (typeof module !== 'undefined') module.exports = {assess, normalizedDigits, percentageUnits, knownLimit, screenDecision, parseMixturePh, productComposition};
