import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<App />);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register(new URL('./sw.js', document.baseURI))
    .catch((error) => {
      console.warn('NaviCamp offline cache unavailable', error);
    });
}
