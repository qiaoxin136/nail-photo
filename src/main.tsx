import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Amplify } from 'aws-amplify';
import App from './App';
import { amplifyOutputs } from './config';
import './App.css';

// Configure Amplify from the generated backend outputs (if present), so Amplify
// features you add later (sign-in, storage, data) work without further setup.
if (amplifyOutputs) {
  Amplify.configure(amplifyOutputs as unknown as Parameters<typeof Amplify.configure>[0]);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
