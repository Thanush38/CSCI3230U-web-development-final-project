// AI-assisted - see AI-USAGE.md #8
import { expect, test } from 'vitest';

import { rank } from './rank.js';

const exercises = [
    { id: '1', name: 'spine stretch', category: 'back', vector: [1, 0] },
    { id: '2', name: 'bench press', category: 'chest', vector: [0, 1] },
    { id: '3', name: 'back extension', category: 'back', vector: [0.8, 0.6] },
];
const ids = (results) => results.map((e) => e.id);

test('puts the closest meaning first and drops unrelated exercises', () => {
    expect(ids(rank(exercises, [1, 0], 'sore spine', 'all'))).toEqual(['1', '3']);
});

test('puts name matches above meaning matches', () => {
    expect(ids(rank(exercises, [1, 0], 'Bench Press', 'all'))).toEqual(['2', '1', '3']);
});

test('only returns the selected muscle group', () => {
    expect(ids(rank(exercises, [0, 1], 'push', 'chest'))).toEqual(['2']);
});

test('leaves the vector out of the results', () => {
    expect(rank(exercises, [1, 0], 'sore spine', 'all')[0]).not.toHaveProperty('vector');
});
