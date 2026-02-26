import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
// Use ?inline to get the CSS as a string for Shadow DOM injection
import tailwindStyles from './index.css?inline'

const initLMS = () => {
  const hostId = 'lms-widget-root';
  let host = document.getElementById(hostId);

  if (!host) {
    host = document.createElement('div');
    host.id = hostId;
    document.body.appendChild(host);
  }

  // Check if already initialized to avoid double mounting
  if (host.shadowRoot) return;

  const shadowRoot = host.attachShadow({ mode: 'open' });

  // Create style tag and inject our CSS string
  const styleTag = document.createElement('style');
  styleTag.textContent = tailwindStyles;
  shadowRoot.appendChild(styleTag);

  const reactRoot = document.createElement('div');
  reactRoot.id = 'lms-app-inner';
  shadowRoot.appendChild(reactRoot);

  const jwt = host.getAttribute('data-jwt') || (window as any).LMS_CONFIG?.jwt;

  if (!jwt) {
    console.error('LMS Widget: No JWT provided.');
  }

  ReactDOM.createRoot(reactRoot).render(
    <React.StrictMode>
      <App jwt={jwt} />
    </React.StrictMode>
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLMS);
} else {
  initLMS();
}

(window as any).initLMS = initLMS;
