// AI-assisted - see AI-USAGE.md #8
const MIN_SCORE = 0.3; // nonsense searches score below this
const MAX_RESULTS = 30;

// The vectors are normalized, so the dot product is the cosine similarity.
function similarity(a, b) {
    return a.reduce((sum, value, i) => sum + value * b[i], 0);
}

export function rank(exercises, queryVector, query, category) {
    const text = query.toLowerCase();

    return exercises
        .filter((e) => category === 'all' || e.category === category)
        .map(({ vector, ...exercise }) => ({
            exercise,
            nameMatch: exercise.name.toLowerCase().includes(text),
            score: similarity(vector, queryVector),
        }))
        // .filter((r) => r.nameMatch || r.score >= MIN_SCORE)
        .sort((a, b) => b.nameMatch - a.nameMatch || b.score - a.score)
        // keep every name match, like the normal search does
        .filter((r, i) => r.nameMatch || i < MAX_RESULTS)
        .map((r) => r.exercise);
}
