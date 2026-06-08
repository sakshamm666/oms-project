/**
 * ============================================
 * MAIN ENTRY POINT - main.jsx
 * ============================================
 * 
 * This is the very first file that runs.
 * It renders the App component into the DOM.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
