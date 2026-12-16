// AI-assisted - see AI-USAGE.md #8
// Gets every exercise from ExerciseDB, turns each one into a vector and saves
// them for the smart search. Run with: npm run build:index
import { writeFile } from 'node:fs/promises';

import { API, toExercise } from '../src/exercises.js';
import { loadModel } from '../src/search/embed.js';

const PAGE_DELAY_MS = 1100; // stay under the API's rate limit

async function fetchAll() {
    const exercises = [];
    let cursor = '';

    do {
        const response = await fetch(`${API}?limit=25${cursor && `&after=${cursor}`}`);
        if (!response.ok) throw new Error(`HTTP Response: ${response.status}`);

        const { data, meta } = await response.json();
        exercises.push(...data.map(toExercise));
        console.log(`Fetched ${exercises.length} of ${meta.total}`);

        cursor = meta.hasNextPage ? meta.nextCursor : '';
        await new Promise((resolve) => setTimeout(resolve, PAGE_DELAY_MS));
    } while (cursor);

    return exercises;
}

function describe(e) {
    return `${e.name}. Targets ${e.muscle}. Body part: ${e.bodyParts.join(', ')}. ` +
        `Also works ${e.secondaryMuscle}. Equipment: ${e.equipment.join(', ')}.`;
}

const exercises = await fetchAll();
const embed = await loadModel();
const index = [];

console.log('Creating vectors...');
for (const exercise of exercises) {
    const { id, name, muscle, category, gif } = exercise;
    const vector = await embed(describe(exercise));
    // 3 decimals is accurate enough and keeps the file small
    index.push({ id, name, muscle, category, gif, vector: vector.map((n) => Number(n.toFixed(3))) });
}

await writeFile('public/exercise-index.json', JSON.stringify(index));
console.log(`Saved ${index.length} exercises`);
