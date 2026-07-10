import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { setNotifyDefaults } from 'notify-bolt';

// ── Global notify-bolt defaults ───────────────────────────────────────────────
setNotifyDefaults({
  mode: 'light',
  defaultSize: 'sm',
  animation: 'slide-up',
  confirmButtonText: 'Yes, proceed',
  cancelButtonText: 'Cancel',
  icons: {
    success: '✅',
    error: '🗑️',
    info: 'ℹ️',
    warning: '⚠️',
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
