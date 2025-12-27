import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Disable StrictMode to prevent double-mounting and WebGL context conflicts
createRoot(document.getElementById('root')!).render(
  <App />
);
