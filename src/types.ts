export type AdviceLevel = 'urgent' | 'see_doctor' | 'pharmacist_or_gp' | 'monitor' | 'uncertain';

/** Shape returned by the Lambda / SageMaker endpoint (serve/inference.py). */
export interface PredictionResult {
  top_class: string;
  top_label: string;
  confidence: number;
  probabilities: Record<string, number>;
  advice_level: AdviceLevel;
  advice: string;
  disclaimer: string;
}

export const CLASS_LABELS: Record<string, string> = {
  beau_s: "Beau's lines",
  black_line: 'Black line (dark streak)',
  clubbing: 'Clubbing',
  healthy_nail: 'Healthy-looking nail',
  onychomycosis: 'Fungal infection',
  onycholysis: 'Nail lifting',
  white_spot: 'White spots',
};

export const LEVEL_INFO: Record<AdviceLevel, { title: string; tone: string }> = {
  urgent: { title: 'Please get this checked soon', tone: 'urgent' },
  see_doctor: { title: 'Book a doctor visit', tone: 'doctor' },
  pharmacist_or_gp: { title: 'Talk to a pharmacist or GP', tone: 'pharmacist' },
  monitor: { title: 'Keep an eye on it', tone: 'monitor' },
  uncertain: { title: 'Result uncertain', tone: 'uncertain' },
};
