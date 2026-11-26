'use strict';

function normalizedDigits(value) {
  return value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15)).replace('٫', '.');
}

function percentageUnits(value) {
  const normalized = normalizedDigits(value.trim());
  if (!/^(?:\d+(?:[.,]\d{1,3})?|[.,]\d{1,3})$/.test(normalized)) return NaN;
  return Math.round(Number(normalized.replace(',', '.')) * 1000);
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

if (typeof module !== 'undefined') module.exports = {assess, normalizedDigits, percentageUnits};
