import test from 'node:test';
import assert from 'node:assert/strict';
import { isDataConstrainedNetwork } from '../../src/core/device/networkHints.ts';

test('Data Saver forces a constrained network tier', () => {
  assert.equal(isDataConstrainedNetwork({ saveData: true, effectiveType: '4g' }), true);
});

test('slow 2G and 2G are treated as constrained', () => {
  assert.equal(isDataConstrainedNetwork({ effectiveType: 'slow-2g' }), true);
  assert.equal(isDataConstrainedNetwork({ effectiveType: '2g' }), true);
});

test('normal 3G/4G and missing network hints are not constrained', () => {
  assert.equal(isDataConstrainedNetwork({ effectiveType: '3g' }), false);
  assert.equal(isDataConstrainedNetwork({ effectiveType: '4g' }), false);
  assert.equal(isDataConstrainedNetwork(undefined), false);
});
