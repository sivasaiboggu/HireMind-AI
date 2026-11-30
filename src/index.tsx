import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';
import './styles/animations.css';
import './styles/editorial.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root HTML mount element");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
