/**
 * Sign Language Model - TensorFlow.js Integration
 * Loads and runs the custom-trained sign language model in the browser.
 */

import * as tf from '@tensorflow/tfjs';

// Model state
let model: tf.LayersModel | null = null;
let labels: string[] = [];
let isLoading = false;
let loadError: string | null = null;

// Model paths
const MODEL_PATH = '/models/sign_language/model.json';
const LABELS_PATH = '/models/sign_language/labels.json';

export interface SignPrediction {
    sign: string;
    confidence: number;
    allPredictions: Array<{ sign: string; confidence: number }>;
}

/**
 * Check if the model is loaded and ready
 */
export function isModelLoaded(): boolean {
    return model !== null && labels.length > 0;
}

/**
 * Check if the model is currently loading
 */
export function isModelLoading(): boolean {
    return isLoading;
}

/**
 * Get any loading error
 */
export function getLoadError(): string | null {
    return loadError;
}

/**
 * Load the TensorFlow.js model and labels
 */
export async function loadModel(): Promise<boolean> {
    if (model !== null) {
        console.log('[SignModel] Model already loaded');
        return true;
    }

    if (isLoading) {
        console.log('[SignModel] Model is already loading...');
        return false;
    }

    isLoading = true;
    loadError = null;

    try {
        console.log('[SignModel] Loading model from', MODEL_PATH);

        // Load model
        model = await tf.loadLayersModel(MODEL_PATH);
        console.log('[SignModel] Model loaded successfully');

        // Load labels
        const labelsResponse = await fetch(LABELS_PATH);
        if (!labelsResponse.ok) {
            throw new Error('Failed to load labels');
        }
        labels = await labelsResponse.json();
        console.log('[SignModel] Labels loaded:', labels.length, 'classes');

        // Warm up the model with a dummy prediction
        const dummyInput = tf.zeros([1, 63]);
        await model.predict(dummyInput) as tf.Tensor;
        dummyInput.dispose();
        console.log('[SignModel] Model warmed up');

        isLoading = false;
        return true;
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error('[SignModel] Failed to load model:', message);
        loadError = message;
        isLoading = false;
        return false;
    }
}

/**
 * Predict sign from hand landmarks
 * 
 * @param landmarks - Array of 21 landmarks, each with [x, y, z] coordinates
 * @returns Prediction result with sign name and confidence
 */
export async function predictSign(landmarks: number[][]): Promise<SignPrediction | null> {
    if (!model || labels.length === 0) {
        console.warn('[SignModel] Model not loaded');
        return null;
    }

    if (landmarks.length !== 21) {
        console.warn('[SignModel] Expected 21 landmarks, got', landmarks.length);
        return null;
    }

    try {
        // Flatten landmarks to 63 values
        const flatLandmarks = landmarks.flat();

        if (flatLandmarks.length !== 63) {
            console.warn('[SignModel] Expected 63 values, got', flatLandmarks.length);
            return null;
        }

        // Create input tensor
        const inputTensor = tf.tensor2d([flatLandmarks], [1, 63]);

        // Run prediction
        const prediction = model.predict(inputTensor) as tf.Tensor;
        const probabilities = await prediction.data();

        // Cleanup tensors
        inputTensor.dispose();
        prediction.dispose();

        // Find top predictions
        const allPredictions = labels
            .map((label, index) => ({
                sign: label,
                confidence: probabilities[index]
            }))
            .sort((a, b) => b.confidence - a.confidence);

        const topPrediction = allPredictions[0];

        return {
            sign: topPrediction.sign,
            confidence: topPrediction.confidence,
            allPredictions: allPredictions.slice(0, 5) // Top 5 predictions
        };
    } catch (error) {
        console.error('[SignModel] Prediction error:', error);
        return null;
    }
}

/**
 * Normalize landmarks relative to the wrist (landmark 0)
 * This makes the model more robust to hand position in frame
 */
export function normalizeLandmarks(landmarks: number[][]): number[][] {
    if (landmarks.length !== 21) return landmarks;

    const wrist = landmarks[0];

    return landmarks.map(([x, y, z]) => [
        x - wrist[0],
        y - wrist[1],
        z - wrist[2]
    ]);
}

/**
 * Dispose the model and free memory
 */
export function disposeModel(): void {
    if (model) {
        model.dispose();
        model = null;
        labels = [];
        console.log('[SignModel] Model disposed');
    }
}

/**
 * Get model info
 */
export function getModelInfo(): object | null {
    if (!model) return null;

    return {
        inputShape: model.inputs[0].shape,
        outputShape: model.outputs[0].shape,
        numClasses: labels.length,
        labels: labels
    };
}
