/**
 * Reads the generated amplify_outputs.json if it exists.
 * import.meta.glob returns {} when the file is missing, so the app still builds
 * before you have run `npx ampx sandbox` (use VITE_NAIL_API_URL in .env.local then).
 */
export interface AmplifyOutputs {
  version?: string;
  custom?: { nailApi?: { url?: string } };
  [key: string]: unknown;
}

const found = import.meta.glob<{ default: AmplifyOutputs }>('../amplify_outputs.json', {
  eager: true,
});

export const amplifyOutputs: AmplifyOutputs | undefined = Object.values(found)[0]?.default;

export const API_URL: string =
  import.meta.env.VITE_NAIL_API_URL || amplifyOutputs?.custom?.nailApi?.url || '';
