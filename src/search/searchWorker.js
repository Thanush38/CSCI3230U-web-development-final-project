// AI-assisted - see AI-USAGE.md #8
// Runs in a Web Worker so the model doesn't freeze the page.
import { loadModel } from './embed.js';
import { rank } from './rank.js';

let embed;
let exercises;

async function load() {
    const response = await fetch('/exercise-index.json');
    exercises = await response.json();
    embed = await loadModel();
    postMessage({ type: 'ready' });
}

async function search({ query, category }) {
    const vector = await embed(query);
    postMessage({ type: 'results', results: rank(exercises, vector, query, category) });
}

function handleError(error) {
    console.error(error);
    postMessage({ type: 'error' });
}

onmessage = (event) => search(event.data).catch(handleError);
load().catch(handleError);
