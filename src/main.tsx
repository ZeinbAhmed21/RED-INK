import React from './vendor/react';
import { createRoot } from './vendor/react-dom-client';
import { App } from './App';
import { checkInk } from './cases/inkCheck';
import './fonts.css';
import './style.css';

// The ink check is a measurement, not a screen. It is off unless the page is opened with
// ?ink=1, and it leaves its answer where a probe can read it.
if (/[?&]ink=1(?:&|$)/.test(location.search)) {
    document.documentElement.dataset.inkCheck = JSON.stringify(checkInk());
}

createRoot(document.getElementById('root')!).render(<App />);
