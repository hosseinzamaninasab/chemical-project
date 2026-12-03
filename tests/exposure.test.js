'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {assessRecord, assessCoexposure, emptyDraft, emptyRow, decimal, sanitizeDraft} = require('../exposure.js');

const inhalation = ['inhalation'];

function exposureRow(overrides = {}) {
  return {
    ...emptyRow(), chemical: 'Analyte A', scheme: 'osha', reference: 'Table Z-1, example', edition: '2026-12-03',
    limit: '100', limitUnit: 'ppm', limitKind: 'twa', limitMinutes: '480',
    measured: '75', sampleUnit: 'ppm', sampleKind: 'twa', sampleMinutes: '480',
    sampleType: 'personal', sampleReference: 'Report A', sampleWindow: 'W1 shift A',
    verified: true, include: true, ...overrides
  };
}

test('compares valid personal TWA data with the entered source limit', () => {
  const below = assessRecord(exposureRow({measured: '۷۵٫۰'}), inhalation);
  assert.equal(below.ratio, 0.75);
  assert.equal(below.band, 'below');
  assert.equal(assessRecord(exposureRow({measured: '100'}), inhalation).band, 'at');
  assert.equal(assessRecord(exposureRow({measured: '101'}), inhalation).band, 'above');
});

test('rejects missing data, non-detects, malformed source URLs and invalid limit values', () => {
  assert.deepEqual(assessRecord(exposureRow({measured: '<0.5'}), inhalation), {reason: 'missingSample'});
  assert.deepEqual(assessRecord(exposureRow({sampleReference: ''}), inhalation), {reason: 'missingSample'});
  assert.deepEqual(assessRecord(exposureRow({limit: '0'}), inhalation), {reason: 'missingLimit'});
  assert.deepEqual(assessRecord(exposureRow({edition: ''}), inhalation), {reason: 'missingLimit'});
  assert.deepEqual(assessRecord(exposureRow({scheme: 'other', jurisdiction: ''}), inhalation), {reason: 'missingLimit'});
  assert.deepEqual(assessRecord(exposureRow({url: 'javascript:alert(1)'}), inhalation), {reason: 'sourceLink'});
  assert.equal(decimal('۰'), 0);
  assert.equal(decimal('۰٫۱۲'), 0.12);
  for (const invalid of ['<0.5', '−1', '1,000', 'NaN', '1e3080', '1e-5000', '']) {
    assert.ok(Number.isNaN(decimal(invalid)), invalid);
  }
});

test('requires a user-supplied publication link for the Iranian OEL scheme', () => {
  const row = exposureRow({scheme: 'iran'});
  assert.deepEqual(assessRecord(row, inhalation), {reason: 'iranSourceLink'});
  assert.deepEqual(assessRecord({...row, url: 'http://example.test/publication'}, inhalation), {reason: 'iranSourceLink'});
  assert.equal(assessRecord({...row, url: 'https://example.test/publication'}, inhalation).ratio, 0.75);
});

test('requires personal sampling, comparable type, unit, interval, and confirmation', () => {
  assert.deepEqual(assessRecord(exposureRow(), ['skin']), {reason: 'route'});
  assert.deepEqual(assessRecord(exposureRow({sampleType: 'area'}), inhalation), {reason: 'location'});
  assert.deepEqual(assessRecord(exposureRow({sampleKind: 'stel'}), inhalation), {reason: 'typeMismatch'});
  assert.deepEqual(assessRecord(exposureRow({sampleUnit: 'mg/m3'}), inhalation), {reason: 'unitMismatch'});
  assert.deepEqual(assessRecord(exposureRow({sampleMinutes: '45'}), inhalation), {reason: 'periodMismatch'});
  assert.deepEqual(assessRecord(exposureRow({limitMinutes: '', sampleMinutes: ''}), inhalation), {reason: 'periodMismatch'});
  assert.deepEqual(assessRecord(exposureRow({verified: false}), inhalation), {reason: 'verifySample'});
});

test('keeps STEL, timed ceiling and instantaneous ceiling comparisons separate', () => {
  const stel = exposureRow({limitKind: 'stel', sampleKind: 'stel', limitMinutes: '15', sampleMinutes: '۱۵'});
  assert.equal(assessRecord(stel, inhalation).minutes, 15);
  const ceiling = exposureRow({limitKind: 'ceiling', sampleKind: 'ceiling', limitMinutes: '', sampleMinutes: ''});
  assert.equal(assessRecord(ceiling, inhalation).minutes, null);
  const timed = exposureRow({limitKind: 'timedCeiling', sampleKind: 'timedCeiling', limitMinutes: '5', sampleMinutes: '5'});
  assert.equal(assessRecord(timed, inhalation).minutes, 5);
  assert.deepEqual(assessRecord({...timed, sampleKind: 'ceiling'}, inhalation), {reason: 'typeMismatch'});
});

test('computes a combined index only for justified same-shift OSHA TWA records', () => {
  const draft = emptyDraft();
  draft.mixture = {enabled: true, target: 'Example organ', rationale: 'Documented assessment A', verified: true};
  draft.rows = [
    exposureRow({measured: '50'}),
    exposureRow({chemical: 'Analyte B', limit: '10', measured: '5', limitUnit: 'mg/m3', sampleUnit: 'mg/m3'})
  ];
  const assess = () => assessCoexposure(draft, draft.rows.map(row => assessRecord(row, inhalation)));
  assert.deepEqual(assess(), {ratio: 1, band: 'at', count: 2});
  draft.rows[1].measured = '6';
  assert.equal(assess().band, 'above');
  draft.rows[1].sampleWindow = 'W2 shift A';
  assert.deepEqual(assess(), {reason: 'mixtureWindow'});
  draft.rows[1].sampleWindow = 'W1 shift A';
  draft.rows[1].edition = '2025';
  assert.deepEqual(assess(), {reason: 'mixtureWindow'});
  draft.rows[1].edition = draft.rows[0].edition;
  draft.rows[1].scheme = 'niosh';
  assert.deepEqual(assess(), {reason: 'mixtureBasis'});
  draft.rows[1].scheme = 'osha';
  draft.mixture.verified = false;
  assert.deepEqual(assess(), {reason: 'mixtureEvidence'});
  draft.mixture.verified = true;
  draft.rows[1].chemical = draft.rows[0].chemical.toUpperCase();
  assert.deepEqual(assess(), {reason: 'mixtureCount'});
  draft.mixture.enabled = false;
  assert.equal(assess(), null);
});

test('restores modern drafts through a restricted schema', () => {
  const draft = sanitizeDraft({
    task: ' A ', form: 'gas', routes: ['inhalation', 'unexpected'],
    rows: [null, exposureRow({unrecognized: true})], controls: {engineering: ' Sample note '},
    mixture: {enabled: 'true', target: 'organ'}
  });
  assert.equal(draft.task, 'A');
  assert.deepEqual(draft.routes, ['inhalation']);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.rows[0].verified, true);
  assert.ok(!Object.hasOwn(draft.rows[0], 'unrecognized'));
  assert.equal(draft.controls.engineering, 'Sample note');
  assert.equal(draft.mixture.enabled, false);
  assert.equal(sanitizeDraft(null), null);
});
