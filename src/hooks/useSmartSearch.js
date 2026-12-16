// AI-assisted - see AI-USAGE.md #8
import { useEffect, useRef, useState } from 'react';

const DEBOUNCE_MS = 200;

/**
 * Searches exercises by meaning instead of by name.
 * Call load() to start downloading the model. If anything fails, ready is
 * false and the caller should use the normal search.
 */
export default function useSmartSearch(query, category) {
    const worker = useRef(null);
    const [ready, setReady] = useState(false);
    const [results, setResults] = useState(null);

    function load() {
        // the model is a big download, so respect the browser's data saver
        if (worker.current || navigator.connection?.saveData) return;

        worker.current = new Worker(new URL('../search/searchWorker.js', import.meta.url), { type: 'module' });
        worker.current.onmessage = ({ data }) => {
            if (data.type === 'results') setResults(data.results);
            else setReady(data.type === 'ready');
        };
        worker.current.onerror = () => setReady(false);
    }

    useEffect(() => () => worker.current?.terminate(), []);

    useEffect(() => {
        if (!query) return;
        const timer = setTimeout(() => worker.current.postMessage({ query, category }), DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [query, category]);

    return { ready, load, results: results ?? [], status: results ? 'ok' : 'loading' };
}
