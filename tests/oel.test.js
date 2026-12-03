'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {parseOelEntry} = require('../oel.js');

const niosh = {
  name: 'The National Institute for Occupational Safety and Health (NIOSH)',
  section: 'Recommended Exposure Limit (REL)'
};
const osha = {
  name: 'Occupational Safety and Health Administration (OSHA)',
  section: 'Permissible Exposure Limit (PEL)'
};

test('separates the published methanol TWA and ST with a skin notation', () => {
  // https://www.cdc.gov/niosh/npg/npgd0397.html
  const parsed = parseOelEntry(niosh, {}, 'TWA 200 ppm (260 mg/m3) ST 250 ppm (325 mg/m3) [skin]');
  assert.equal(parsed.incomplete, false);
  assert.deepEqual(parsed.rows.map(row => [row.kind, row.authority, row.periodKey, row.skin]), [
    ['oelTwa', 'exposureRel', 'exposureRelPeriod', true],
    ['oelStel', 'exposureRel', 'oelNioshStel', true]
  ]);
  assert.deepEqual(parsed.rows.map(row => row.measurements), [
    [{value: '200', unit: 'ppm'}, {value: '260', unit: 'mg/m³'}],
    [{value: '250', unit: 'ppm'}, {value: '325', unit: 'mg/m³'}]
  ]);
});

test('preserves separate fibre-count TWA and excursion values with their periods', () => {
  // https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.1001
  const parsed = parseOelEntry(osha, {},
    '0.1 fiber/cc as an 8-hour time-weighted average (TWA); 1.0 fibres/cm³ over a 30-minute excursion limit');
  assert.equal(parsed.incomplete, false);
  assert.deepEqual(parsed.rows.map(row => [row.kind, row.period, row.measurements[0]]), [
    ['oelTwa', '8 hour', {value: '0.1', unit: 'f/cc'}],
    ['oelExcursion', '30 minute', {value: '1.0', unit: 'f/cc'}]
  ]);
});

test('parses a ceiling independently and preserves stated metadata', () => {
  const parsed = parseOelEntry(osha, {label: 'Revision 2024-06-01'}, 'C 2 mg/m³');
  const [row] = parsed.rows;
  assert.equal(row.kind, 'oelCeiling');
  assert.equal(row.periodKey, 'oelCeilingPeriod');
  assert.equal(row.edition, 'Revision 2024-06-01');
  assert.equal(row.authority, 'exposurePel');
});

test('uses the specific local authority and no inferred averaging period', () => {
  const group = {name: 'ILO-WHO International Chemical Safety Cards', section: 'Occupational Exposure Limits (OEL)'};
  const [row] = parseOelEntry(group, {label: 'EU-OEL'}, '20 µg m⁻³ (respirable)').rows;
  assert.equal(row.authority, 'exposureEu');
  assert.equal(row.periodKey, 'exposurePeriodMissing');
  assert.equal(row.kind, 'oelUnspecified');
  assert.deepEqual(row.measurements, [{value: '20', unit: 'µg/m³', qualifier: 'respirable'}]);
});

test('does not turn ranges, incomplete units or negative values into limits', () => {
  for (const value of ['TWA 1210 mg/m', 'TWA 1-3 mg/m3', 'TWA 1 – 3 mg/m3', 'TWA −1 mg/m3',
    'No established REL', 'TWA 10 and 20 ppm to 30 ppm', 'TWA 5 ppm or 10 ppm']) {
    assert.deepEqual(parseOelEntry(niosh, {}, value), {rows: [], incomplete: true});
  }
});

test('preserves different particulate fractions reported in the same unit', () => {
  const [row] = parseOelEntry(niosh, {}, 'TWA 10 mg/m³ (total) and 5 mg/m³ (respirable)').rows;
  assert.deepEqual(row.measurements, [
    {value: '10', unit: 'mg/m³', qualifier: 'total'}, {value: '5', unit: 'mg/m³', qualifier: 'respirable'}
  ]);
});

test('normalizes particle-count and expanded mass units without converting values', () => {
  const group = {name: 'Secondary source', section: 'Occupational Exposure Limits (OEL)'};
  const [dust] = parseOelEntry(group, {}, 'TWA 4 million particles per cubic foot').rows;
  const [mass] = parseOelEntry(group, {}, 'TWA 3.5 mg per cubic metre').rows;
  assert.deepEqual(dust.measurements, [{value: '4', unit: 'mppcf'}]);
  assert.deepEqual(mass.measurements, [{value: '3.5', unit: 'mg/m³'}]);
  assert.equal(mass.authority, 'exposureAuthorityUnknown');
});

test('merges matched OSHA mirror records but keeps incompatible periods or editions distinct', () => {
  const {oelGroupKey} = require('../oel.js');
  const base = {authority: 'exposurePel', kind: 'oelTwa', edition: '', period: '', periodKey: 'exposurePelPeriod',
    measurements: [{value: '200', unit: 'ppm'}, {value: '260', unit: 'mg/m³'}]};
  const mirror = {...base, period: '8 Hour', skin: true};
  const key = oelGroupKey(base, 'original', 'TWA');
  assert.equal(oelGroupKey(mirror, 'mirror', 'TWA'), key);
  assert.notEqual(oelGroupKey({...mirror, edition: '2025 revision'}, 'mirror', 'TWA'), key);
  assert.notEqual(oelGroupKey({...mirror, period: '10 Hour'}, 'mirror', 'TWA'), key);
});
