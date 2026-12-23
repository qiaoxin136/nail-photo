import { API_URL } from '../config';
import type { PredictionResult } from '../types';

const TIMEOUT_MS = 90_000;

async function postOnce(base64: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64 }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Sends the photo to the prediction API. Retries once on 503/504, which usually
 * means the serverless endpoint was waking up (cold start).
 */
export async function predict(base64: string): Promise<PredictionResult> {
  if (!API_URL) {
    throw new Error(
      'The API URL is not configured. Run `npx ampx sandbox` or set VITE_NAIL_API_URL in .env.local.',
    );
  }

  let res: Response;
  try {
    res = await postOnce(base64);
    if (res.status === 503 || res.status === 504) res = await postOnce(base64);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The request timed out. Please try again in a moment.');
    }
    throw new Error(
      'Could not reach the service. Check your connection, and that CORS is enabled on the API.',
    );
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new Error(`The service returned an unexpected response (HTTP ${res.status}).`);
  }

  if (!res.ok) {
    const message =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error: unknown }).error)
        : `HTTP ${res.status}`;
    throw new Error(`The service could not analyse the photo: ${message}`);
  }

  const result = data as Partial<PredictionResult>;
  if (!result.top_class || !result.probabilities) {
    throw new Error('The service returned an incomplete result.');
  }
  return result as PredictionResult;
}
