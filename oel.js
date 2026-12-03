'use strict';

if (typeof ui !== 'undefined') Object.assign(ui, {
  oelTwa: ['Time-weighted average (TWA)', 'میانگین وزنی-زمانی (TWA)'],
  oelStel: ['Short-term exposure limit (STEL)', 'حد مواجههٔ کوتاه‌مدت (STEL)'],
  oelCeiling: ['Ceiling limit (C)', 'حد سقفی (C)'],
  oelExcursion: ['Excursion limit (EL)', 'حد نوسان مواجهه (EL)'],
  oelUnspecified: ['Limit type not specified', 'نوع حد مشخص نشده است'],
  oelSkin: ['Skin notation · potential dermal absorption', 'نشان پوست · احتمال جذب پوستی'],
  oelNioshStel: ['NIOSH default: 15-minute average unless specified otherwise.', 'بازهٔ پیش‌فرض NIOSH: میانگین ۱۵ دقیقه‌ای، مگر آنکه بازهٔ دیگری ذکر شود.'],
  oelOshaStel: ['OSHA default: 15-minute average unless specified otherwise.', 'بازهٔ پیش‌فرض OSHA: میانگین ۱۵ دقیقه‌ای، مگر آنکه بازهٔ دیگری ذکر شود.'],
  oelCeilingPeriod: ['Ceiling value. Check the source for the measurement and averaging method.', 'حد سقفی. روش اندازه‌گیری و میانگین‌گیری را در منبع بررسی کنید.'],
  oelPeriod: ['Period reported by source: {period}', 'بازهٔ گزارش‌شده در منبع: {period}'],
  oelSourceEdition: ['Version as cited: {edition}', 'ویرایش ذکرشده: {edition}'],
  oelNoEdition: ['Edition or revision not provided in the annotation.', 'ویرایش یا تاریخ بازنگری در دادهٔ مرجع درج نشده است.'],
  oelOriginalLimit: ['Original entry and qualifications', 'متن اصلی مدخل و شرایط آن'],
  oelLocalIran: ['For workplaces in Iran, look up the locally applicable limit in the Ministry of Health reference.', 'برای محیط‌های کاری ایران، حد معتبر محل کار را در مرجع وزارت بهداشت بررسی کنید.'],
  oelIranLink: ['Iran occupational exposure limits · 6th edition, 1405 · hosted copy of the Ministry reference', 'حدود مجاز مواجههٔ شغلی ایران · ویرایش ششم ۱۴۰۵ · نسخهٔ میزبانی‌شدهٔ سند وزارت بهداشت'],
  oelUiNoValue: ['No structured limits were retrieved. Review the supplier SDS and the applicable authority.', 'حد قابل نمایش به‌شکل ساختاریافته دریافت نشد. SDS تأمین‌کننده و مرجع معتبر محل کار را بررسی کنید.'],
  oelUiIncomplete: ['Some source entries lack an unambiguous value or unit. Open the source to interpret these entries.', 'مقدار یا واحد بعضی مدخل‌ها روشن نیست. برای تفسیر این موارد به منبع اصلی مراجعه کنید.']
});

const iranOelReference = 'https://www.ecivs.co/wp-content/uploads/2026/07/IRAN-OEL_6th-Ed_1405.pdf#page=1';

const exposureLimitHeads = new Set([
  'Permissible Exposure Limit (PEL)', 'Recommended Exposure Limit (REL)', 'Occupational Exposure Limits (OEL)'
]);

const oelMarkers = /\b(?:time[\s-]+weighted[\s-]+average|TWA|short[\s-]+term(?:[\s-]+exposure[\s-]+limit)?|STEL|ST(?=\s*[:=]?\s*[\d.<≤])|ceiling(?:[\s-]+limit)?|C(?=\s*[:=]?\s*[\d.<≤])|excursion(?:[\s-]+(?:limit|level))?|EL(?=\s*[:=]?\s*[\d.<≤]))\b/gi;
const oelUnits = /(?<![\d.,–−-])([<≤>≥~≈]?\s*(?:\d+(?:[.,]\d+)*|\.\d+)(?:\s*[eE][+-]?\d+)?)\s*(ppm|ppb|mppcf|million\s+particles\s+per\s+cubic\s+foot|[μµumn]?g\s*(?:\/\s*m(?:\s*\^?\s*3|³)|(?:\s*[·⋅.]\s*|\s+)m(?:\s*-3|⁻³)|\s+per\s+cubic\s+met(?:er|re))|(?:f|fibers?|fibres?)\s*(?:\/\s*(?:cc|cm(?:\s*\^?\s*3|³))|\s+per\s+cubic\s+centimet(?:er|re)))(?![\w³/])(?!\s*(?:[-−]\s*1|\^|⁻))/gi;

function oelType(word) {
  if (/^(?:time|TWA)/i.test(word)) return 'oelTwa';
  if (/^(?:short|ST)/i.test(word)) return 'oelStel';
  if (/^(?:excursion|EL)/i.test(word)) return 'oelExcursion';
  return 'oelCeiling';
}

function oelMeasurements(segment) {
  const measurements = [];
  for (const match of segment.matchAll(oelUnits)) {
    const before = segment.slice(0, match.index);
    if (/(?:^|[(=:\d])\s*[-−–]\s*$|\d\s+to\s*$/i.test(before)) continue;
    const rawUnit = match[2].toLowerCase();
    const mass = rawUnit.match(/^[μµumn]?g/)?.[0];
    const unit = mass ? mass.replace(/[μu]/, 'µ') + '/m³' :
      /^(?:fib[er]|f\s*\/)/i.test(rawUnit) ? 'f/cc' :
      rawUnit.startsWith('million') ? 'mppcf' : rawUnit;
    const qualifier = segment.slice(match.index + match[0].length)
      .match(/^\s*\(\s*(resp(?:irable)?|inhalable|thoracic|total)(?:\s+(?:fraction|particulate))?\s*\)/i)?.[1];
    const normalized = {value: match[1].trim().replace(/\s+/g, ''), unit};
    if (qualifier) normalized.qualifier = qualifier;
    if (!measurements.some(item => item.value === normalized.value && item.unit === unit &&
        item.qualifier === normalized.qualifier)) measurements.push(normalized);
  }
  return measurements;
}

function limitAuthority(group, raw) {
  if (/\bCal[ /-]?OSHA\b/i.test(raw + ' ' + group.name)) return 'exposureCal';
  if (/\bEU[ -]OEL\b/i.test(raw)) return 'exposureEu';
  if (/\bNIOSH\b|Occupational Safety and Health Administration|\bOSHA\b/i.test(group.name)) {
    if (group.section === 'Recommended Exposure Limit (REL)') return 'exposureRel';
    if (group.section === 'Permissible Exposure Limit (PEL)') return 'exposurePel';
  }
  return 'exposureAuthorityUnknown';
}

function sourcePeriods(text) {
  const matches = text.match(/\b\d+(?:\.\d+)?\s*[-–]?\s*(?:hours?|hrs?|h|minutes?|mins?|min|seconds?|secs?|sec)\b/gi) || [];
  return [...new Set(matches.map(item => item.replace(/^\s*(\d+(?:\.\d+)?)\s*[-–]?\s*/, '$1 ')))].join(' · ');
}

function limitPeriod(type, authority) {
  if (type === 'oelCeiling') return 'oelCeilingPeriod';
  if (type === 'oelTwa' && authority === 'exposureRel') return 'exposureRelPeriod';
  if (type === 'oelTwa' && authority === 'exposurePel') return 'exposurePelPeriod';
  if (type === 'oelStel' && authority === 'exposureRel') return 'oelNioshStel';
  if (type === 'oelStel' && authority === 'exposurePel') return 'oelOshaStel';
  return 'exposurePeriodMissing';
}

function findOelMarkers(text) {
  return [...text.matchAll(oelMarkers)].filter((current, index, matches) => {
    const previous = matches[index - 1];
    return !previous || oelType(current[0]) !== oelType(previous[0]) ||
      oelMeasurements(text.slice(previous.index, current.index)).length;
  });
}

function parseOelEntry(group, entry, value) {
  const label = entry.label || '';
  const marks = findOelMarkers(value);
  const labelMark = findOelMarkers(label)[0];
  const explicitSkin = /\[\s*skin\s*\]|\(\s*skin\s*\)|\bskin notation\b/i.test(label + ' ' + value);
  const edition = (label + ' ' + value).match(
    /\b(?:\d+(?:st|nd|rd|th)\s+ed(?:ition)?(?:[.,]?\s*\d{4})?|(?:edition|revision|revised)\s*[:.]?\s*(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{4}))\b/i
  )?.[0] || '';

  let parts = [];
  if (marks.length < 2) {
    parts = [{text: value, type: marks[0] || labelMark}];
  } else {
    const clauses = value.split(/[\n;]+/).map(text => ({text, markers: findOelMarkers(text)}))
      .filter(({text, markers}) => markers.length || oelMeasurements(text).length);
    if (clauses.length > 1 && clauses.every(({markers}) => markers.length === 1)) {
      parts = clauses.map(({text, markers}) => ({text, type: markers[0]}));
    } else if (!oelMeasurements(value.slice(0, marks[0].index)).length) {
      parts = marks.map((type, index) => ({text: value.slice(type.index, marks[index + 1]?.index), type}));
    }
  }
  const rows = parts.map(({text, type}) => {
    const measurements = oelMeasurements(text);
    if (!measurements.length) return null;
    for (const [index, item] of measurements.entries()) {
      if (measurements.slice(index + 1).some(other =>
        item.unit === other.unit && (!item.qualifier || !other.qualifier || item.qualifier === other.qualifier))) {
        return null;
      }
    }
    const kind = type ? oelType(type[0]) : 'oelUnspecified';
    const authority = limitAuthority(group, label + ' ' + text);
    const period = sourcePeriods(text) || (parts.length === 1 ? sourcePeriods(label) : '');
    return {measurements, kind, authority, period, periodKey: limitPeriod(kind, authority), skin: explicitSkin, edition};
  }).filter(Boolean);

  return {rows, incomplete: !parts.length || parts.length > rows.length};
}

function oelGroupKey(limit, source, value) {
  const {authority, kind, edition} = limit;
  const explicitHours = limit.period.match(/^(\d+(?:\.\d+)?)\s*h(?:r|rs|our|ours)?$/i);
  const explicitMinutes = limit.period.match(/^(\d+(?:\.\d+)?)\s*min(?:s|ute|utes)?$/i);
  const period = explicitHours ? Number(explicitHours[1]) * 60 : explicitMinutes ? Number(explicitMinutes[1]) :
    limit.period.toLowerCase();
  const comparisonPeriod = period || (limit.periodKey === 'exposurePelPeriod' ? 480 :
    limit.periodKey === 'oelNioshStel' || limit.periodKey === 'oelOshaStel' ? 15 : limit.periodKey);
  const measurements = limit.measurements.map(({value: quantity, unit, qualifier}) => {
    const simple = /^\d+(?:\.\d+)?$/.test(quantity) ? String(Number(quantity)) : quantity;
    return [simple, unit, qualifier?.toLowerCase()];
  }).sort();
  const origin = authority === 'exposureAuthorityUnknown' || kind === 'oelUnspecified' ? [source, value] : null;
  return JSON.stringify([authority, kind, comparisonPeriod, edition, measurements, origin]);
}

if (typeof module !== 'undefined') module.exports = {parseOelEntry, oelGroupKey};
