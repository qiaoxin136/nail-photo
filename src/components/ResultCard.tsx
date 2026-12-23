import { CLASS_LABELS, LEVEL_INFO, type PredictionResult } from '../types';

interface ResultCardProps {
  result: PredictionResult;
}

const pct = (p: number) => (p < 0.01 ? '<1%' : `${(p * 100).toFixed(p >= 0.995 ? 0 : 1)}%`);

export function ResultCard({ result }: ResultCardProps) {
  const level = LEVEL_INFO[result.advice_level] ?? LEVEL_INFO.uncertain;
  const ranked = Object.entries(result.probabilities).sort((a, b) => b[1] - a[1]);
  const blackLineFlag = result.advice_level === 'urgent' && result.top_class !== 'black_line';

  return (
    <section className={`result result--${level.tone}`} aria-live="polite">
      <div className="result__badge">{level.title}</div>

      <h2 className="result__label">
        {blackLineFlag ? 'Possible dark streak' : result.top_label}
      </h2>
      <p className="result__confidence">
        {blackLineFlag
          ? `Top match: ${result.top_label} (${pct(result.confidence)}), but a dark streak could not be ruled out`
          : `${pct(result.confidence)} match`}
      </p>

      <p className="result__advice">{result.advice}</p>

      <details className="result__details">
        <summary>See all scores</summary>
        <ul className="bars">
          {ranked.map(([cls, p]) => (
            <li key={cls} className={cls === result.top_class ? 'bars__row bars__row--top' : 'bars__row'}>
              <span className="bars__name">{CLASS_LABELS[cls] ?? cls}</span>
              <span className="bars__track" aria-hidden="true">
                <span className="bars__fill" style={{ width: `${Math.max(p * 100, 0.5)}%` }} />
              </span>
              <span className="bars__value">{pct(p)}</span>
            </li>
          ))}
        </ul>
      </details>

      <p className="result__disclaimer">{result.disclaimer}</p>
    </section>
  );
}
