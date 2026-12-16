// AI-assisted - see AI-USAGE.md #8
import { pipeline } from '@huggingface/transformers';

// Shared by the build script and the browser, because vectors can only be
// compared if they come from the same model.
export async function loadModel() {
    const model = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' });

    return async function embed(text) {
        const output = await model(text, { pooling: 'mean', normalize: true });
        return output.tolist()[0];
    };
}
