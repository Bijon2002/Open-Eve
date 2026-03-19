import React from 'react';
import { createRoot } from 'react-dom/client';
import ContentApp from './ContentApp';

console.log('Open Eve content script loaded.');

const initApp = () => {
  const container = document.createElement('div');
  container.id = 'open-eve-root';
  document.body.appendChild(container);

  createRoot(container).render(<ContentApp />);
};

if (window === window.top) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
}

if (window === window.top) {
  // Use a slight delay to ensure the body is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
}
