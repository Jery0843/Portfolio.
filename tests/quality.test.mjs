import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIERS, pixelRatio } from '../src/lib/world/quality.js';

test('a slow machine never drops below the minimum resolution', () => {
    assert.equal(pixelRatio(TIERS[0], 0.55, 1867, 806, 1), 0.75);
});

test('a fast machine is still capped by its tier', () => {
    assert.equal(pixelRatio(TIERS[2], 1, 1280, 720, 3), 2);
});

test('the minimum never exceeds the screen ratio', () => {
    assert.equal(pixelRatio(TIERS[0], 0.55, 1867, 806, 0.5), 0.5);
});
