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
const screeningVersion = '2026-12-03.1';
const specificLimits = [
  {cid: 14798, cas: '1310-73-2', names: /^(?:sodium hydroxide|caustic soda|سدیم هیدروکسید|سود سوزآور)$/i, source: clpAnnexVI, note: 'sodiumLimit'},
  {cid: 14797, cas: '1310-58-3', names: /^(?:potassium hydroxide|caustic potash|پتاسیم هیدروکسید|هیدروکسید پتاسیم)$/i, source: 'https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=uriserv%3AOJ.L_.2018.115.01.0001.01.ENG#page=88', note: 'potassiumLimit'},
  {cid: 176, cas: '64-19-7', names: /^(?:acetic acid|glacial acetic acid|اسید استیک)$/i, source: 'https://eur-lex.europa.eu/eli/reg/2008/1272/2019-07-26/eng'},
  {cid: 313, cas: '7647-01-0', names: /^(?:hydrochloric acid|hydrogen chloride|اسید هیدروکلریک|هیدروژن کلرید)$/i, source: clpAnnexVI}
];

function knownLimit({cid, cas, name, fa}) {
  const normalize = value => (value || '').normalize('NFKC').replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim();
  return specificLimits.find(entry => entry.cid === cid || entry.cas === cas ||
    entry.names.test(normalize(name)) || entry.names.test(normalize(fa)));
}

function screenDecision(rows, confirmed, conditions = {}) {
  const blocked = rows.filter(row => row.rule === 'specific' || knownLimit(row.chemical));
  if (blocked.length) return {reason: 'blockedSpecific', blocked: blocked.map(row => {
    const limit = knownLimit(row.chemical);
    return {chemical: row.chemical, source: limit?.source, note: limit?.note};
  })};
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

if (typeof module !== 'undefined') module.exports = {assess, normalizedDigits, percentageUnits, knownLimit, screenDecision, parseMixturePh};
