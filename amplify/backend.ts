import { defineBackend } from '@aws-amplify/backend';

/**
 * Amplify Gen 2 backend.
 *
 * The prediction API (API Gateway -> Lambda -> SageMaker endpoint) already exists,
 * so the backend registers its URL as a custom output. Amplify writes it into
 * amplify_outputs.json, and the React app reads it from there.
 *
 * To point the app at a different API, set NAIL_API_URL in the Amplify console
 * (App settings > Environment variables) or in your shell before `npx ampx sandbox`.
 *
 * Later you can add Amplify resources here, for example sign-in:
 *   import { auth } from './auth/resource';
 *   const backend = defineBackend({ auth });
 */
const NAIL_API_URL =
  process.env.NAIL_API_URL ??
  'https://4eblgtqli5.execute-api.us-east-1.amazonaws.com/default/nail-identify';

const backend = defineBackend({});

backend.addOutput({
  custom: {
    nailApi: {
      url: NAIL_API_URL,
    },
  },
});
