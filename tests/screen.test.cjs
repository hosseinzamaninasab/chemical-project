'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {screenDecision, percentageUnits} = require('../screen.js');

const water = {chemical: {cid: 962, name: 'Water'}, units: 98000, skin: '', eye: '', rule: 'generic', evidence: true};
const irritant = {chemical: {cid: 180, name: 'Acetone'}, units: 10000, skin: '', eye: 'H319', rule: 'generic', evidence: true};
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
