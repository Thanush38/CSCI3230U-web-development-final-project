// AI-assisted - see AI-USAGE.md #8
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import ExerciseList from './ExerciseList.jsx';

let worker;

class FakeWorker {
    constructor() {
        worker = this;
    }
    postMessage = vi.fn();
    terminate = vi.fn();
    reply(data) {
        act(() => this.onmessage({ data }));
    }
}

beforeEach(() => {
    vi.stubGlobal('Worker', FakeWorker);
    vi.stubGlobal('fetch', vi.fn(async () => ({
        ok: true,
        json: async () => ({ data: [{ exerciseId: '1', name: 'name search result' }], meta: {} }),
    })));
});

afterEach(() => vi.unstubAllGlobals());

async function type(text) {
    await userEvent.type(screen.getByRole('searchbox'), text);
}

test('uses the name search while the model is loading', async () => {
    render(<ExerciseList />, { wrapper: MemoryRouter });
    await type('press');

    expect(await screen.findByText('name search result')).toBeInTheDocument();
    expect(worker.postMessage).not.toHaveBeenCalled();
});

test('uses the smart search once the model is ready', async () => {
    render(<ExerciseList />, { wrapper: MemoryRouter });
    await userEvent.click(screen.getByRole('searchbox'));
    worker.reply({ type: 'ready' });
    await type('sore back');

    await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledWith({ query: 'sore back', category: 'all' }));
    worker.reply({ type: 'results', results: [{ id: '2', name: 'spine stretch' }] });

    expect(screen.getByText('spine stretch')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
});

test('goes back to the name search if the smart search fails', async () => {
    render(<ExerciseList />, { wrapper: MemoryRouter });
    await userEvent.click(screen.getByRole('searchbox'));
    worker.reply({ type: 'ready' });
    await type('press');
    worker.reply({ type: 'error' });

    expect(await screen.findByText('name search result')).toBeInTheDocument();
});
