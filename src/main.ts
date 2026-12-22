import { mount } from 'svelte';
import App from './App.svelte';
import './app.css';
import { language } from './lib/i18n';

document.documentElement.lang = language;

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Offline support is optional, for example when hosted without HTTPS.
  });
}

export default mount(App, { target: document.getElementById('app')! });
