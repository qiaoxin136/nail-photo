import { useEffect, useState } from 'react';
import { DropZone } from './components/DropZone';
import { ResultCard } from './components/ResultCard';
import { prepareImage, validateFile } from './lib/image';
import { predict } from './lib/predict';
import type { PredictionResult } from './types';

type Status = 'idle' | 'ready' | 'analyzing' | 'done' | 'error';

export default function App() {
  const [status, setStatus] = useState<Status>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [imageB64, setImageB64] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);

  // After a few seconds of waiting, explain the cold start.
  useEffect(() => {
    if (status !== 'analyzing') return;
    setSlow(false);
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [status]);

  const handleFile = async (file: File) => {
    setResult(null);
    setError(null);
    const problem = validateFile(file);
    if (problem) {
      setError(problem);
      setStatus('error');
      return;
    }
    try {
      const img = await prepareImage(file);
      setPreview(img.previewUrl);
      setImageB64(img.base64);
      setStatus('ready');
    } catch (e) {
      setError((e as Error).message);
      setStatus('error');
    }
  };

  const analyze = async () => {
    if (!imageB64) return;
    setStatus('analyzing');
    setError(null);
    try {
      setResult(await predict(imageB64));
      setStatus('done');
    } catch (e) {
      setError((e as Error).message);
      setStatus('error');
    }
  };

  const reset = () => {
    setStatus('idle');
    setPreview(null);
    setImageB64(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="page">
      <header className="header">
        <h1>Nail Check</h1>
        <p>Upload a photo of one nail to get general guidance on what to do next.</p>
      </header>

      <main className="card">
        {!preview ? (
          <>
            <DropZone onFile={handleFile} />
            <ul className="tips">
              <li>One nail, filling most of the photo</li>
              <li>Good, even light without flash glare</li>
              <li>Nail polish removed</li>
            </ul>
          </>
        ) : (
          <div className="photo">
            <img src={preview} alt="Your nail photo" className="photo__img" />
            {status === 'analyzing' && (
              <div className="photo__overlay">
                <span className="spinner" aria-hidden="true" />
                <span>{slow ? 'Waking up the model, this can take up to 30 seconds…' : 'Analysing…'}</span>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="alert" role="alert">
            {error}
          </div>
        )}

        {result && <ResultCard result={result} />}

        {preview && (
          <div className="actions">
            {status !== 'done' && (
              <button className="btn btn--primary" onClick={analyze} disabled={status === 'analyzing'}>
                {status === 'analyzing' ? 'Analysing…' : status === 'error' ? 'Try again' : 'Check my nail'}
              </button>
            )}
            <button className="btn btn--ghost" onClick={reset} disabled={status === 'analyzing'}>
              {status === 'done' ? 'Check another photo' : 'Choose a different photo'}
            </button>
          </div>
        )}
      </main>

      <footer className="footer">
        This tool is for general information only and is not a medical device or a diagnosis.
        Photos are sent for analysis and are not stored.
      </footer>
    </div>
  );
}
