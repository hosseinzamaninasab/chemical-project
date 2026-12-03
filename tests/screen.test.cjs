'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {screenDecision, percentageUnits, knownLimit, productComposition} = require('../screen.js');

const water = {chemical: {cid: 962, name: 'Water'}, units: 98000, skin: '', eye: '', rule: 'generic', evidence: true, kind: 'substance', limitReview: 'SDS Section 2; Annex VI identity checked'};
const irritant = {chemical: {cid: 180, name: 'Acetone'}, units: 10000, skin: '', eye: 'H319', rule: 'generic', evidence: true, kind: 'substance', limitReview: 'SDS Section 2; Annex VI identity checked'};
const aqueous = {phase: 'aqueous', ph: '7', reserve: 'reviewed', method: 'additive'};

test('Annex VI 019-002-00-8 prevents a generic result for the audited case', () => {
  for (const chemical of [
    {cid: 14797, name: 'Potassium hydroxide'},
    {cas: '1310-58-3', name: 'Product grade A'},
    {name: 'هیدروکسید پتاسیم'}
  ]) {
    const ingredient = {...irritant, chemical, units: 2000, skin: 'H314', eye: '?'};
    const decision = screenDecision([ingredient, water], true, aqueous);
    assert.equal(decision.reason, 'blockedSpecific');
    assert.equal(decision.result, undefined);
    assert.equal(decision.blocked[0].note, 'potassiumLimit');
  }
});

test('rejects gas, extreme pH, unverified reserve and non-additive methods', () => {
  const formulas = [
    [{phase: 'gas'}, 'gasOutsideScope'],
    [{phase: ''}, 'phaseRequired'],
    [{ph: ''}, 'phRequired'],
    [{ph: '۲'}, 'extremePhReview'],
    [{ph: '۱۱٫۵'}, 'extremePhReview'],
    [{ph: '-0.1'}, 'extremePhReview'],
    [{reserve: 'relevant'}, 'extremePhReview'],
    [{reserve: ''}, 'reserveRequired'],
    [{method: 'other'}, 'otherMethod'],
    [{method: ''}, 'methodRequired']
  ];
  for (const [conditions, expected] of formulas) {
    const result = screenDecision([irritant, {...water, units: 90000}], true, {...aqueous, ...conditions});
    assert.equal(result.reason, expected);
    assert.equal(result.result, undefined);
  }
});

test('requires product evidence and separate confirmation for real calculations', () => {
  const ingredient = {...irritant, evidence: false};
  const rows = [ingredient, {...water, units: 90000}];
  assert.equal(screenDecision(rows, true, aqueous).reason, 'sdsEvidenceRequired');
  assert.equal(screenDecision([{...irritant, limitReview: ''}, rows[1]], true, aqueous).reason, 'limitReviewRequired');
  assert.equal(screenDecision([{...irritant, kind: ''}, rows[1]], true, aqueous).reason, 'ingredientKindRequired');
  assert.equal(screenDecision(rows, false, {...aqueous, example: true}).reason, 'needConfirm');
  assert.equal(screenDecision(rows, true, {...aqueous, example: true}).result.eye, 'H319');
});

test('matches generic eye threshold exactly at the supported boundary', () => {
  for (const [fraction, expected] of [['۹٫۹۹۹', null], ['۱۰', 'H319']]) {
    const units = percentageUnits(fraction);
    const rows = [{...irritant, units}, {...water, units: 100000 - units}];
    assert.equal(screenDecision(rows, true, aqueous).result.eye, expected);
  }
});

test('uses the pinned Annex VI index, including sulfuric acid and group indices', () => {
  for (const chemical of [{cas: '7664-93-9'}, {cid: 1118}, {name: 'اسید سولفوریک'}]) {
    const decision = screenDecision([{...irritant, chemical}, water], true, aqueous);
    assert.equal(decision.reason, 'blockedSpecific');
    assert.equal(decision.blocked[0].index, '016-020-00-8');
    assert.match(decision.blocked[0].source, /20260701#page=620$/);
  }
  assert.equal(knownLimit({cas: '123-42-2'}).index, '603-016-00-1');
  assert.equal(knownLimit({name: 'Group entry'}, 'SDS Section 2; Annex VI 035-002-01-8').index, '035-002-01-8');
});

test('calculates commercial constituent contributions and blocks unreviewed generic classification', () => {
  const parts = [{name: 'Component A', low: '۴۰', high: '۵۰'}, {name: 'Component B', low: '50', high: '60'}];
  const commercial = {...irritant, kind: 'product', components: parts};
  const composition = productComposition(10000, parts);
  assert.equal(composition.complete, true);
  assert.equal(composition.parts[0].finalLow, 4000);
  assert.equal(composition.parts[0].finalHigh, 5000);
  assert.equal(productComposition(10000, [{name: 'A', low: '50'}]).parts[0].finalHigh, 5000);
  assert.equal(productComposition(10000, parts.slice(0, 1)).complete, false);
  assert.equal(screenDecision([commercial, water], true, aqueous).reason, 'commercialReview');
  const invalid = {...commercial, components: [...parts, {name: 'Component C', low: '25'}]};
  assert.equal(screenDecision([invalid, water], true, aqueous).reason, 'compositionInvalid');
});
