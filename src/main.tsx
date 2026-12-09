import React from './vendor/react';
import { createRoot } from './vendor/react-dom-client';
import { App } from './App';
import './style.css';

createRoot(document.getElementById('root')!).render(<App />);

