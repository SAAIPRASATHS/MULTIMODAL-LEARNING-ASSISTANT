'use client';

import { useState } from 'react';

export default function TestGeminiPage() {
    const [models, setModels] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const listModels = async () => {
        setLoading(true);
        setError('');
        try {
            const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
            );
            const data = await response.json();

            if (data.error) {
                setError(data.error.message);
            } else if (data.models) {
                setModels(data.models.map((m: { name: string }) => m.name));
            }
        } catch (err) {
            setError(String(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 bg-slate-900 min-h-screen text-white">
            <h1 className="text-2xl font-bold mb-4">Gemini API Test</h1>

            <button
                onClick={listModels}
                disabled={loading}
                className="px-4 py-2 bg-violet-600 rounded-lg hover:bg-violet-700 disabled:opacity-50"
            >
                {loading ? 'Loading...' : 'List Available Models'}
            </button>

            {error && (
                <div className="mt-4 p-4 bg-red-500/20 border border-red-500 rounded-lg">
                    <p className="text-red-400">{error}</p>
                </div>
            )}

            {models.length > 0 && (
                <div className="mt-4">
                    <h2 className="text-lg font-semibold mb-2">Available Models ({models.length}):</h2>
                    <ul className="space-y-1 bg-slate-800 p-4 rounded-lg max-h-96 overflow-auto">
                        {models.map((model, i) => (
                            <li key={i} className="text-sm font-mono text-emerald-400">
                                {model}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
