import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { SmartHRProvider } from 'smarthr-ui';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import './App.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found. Please check public/index.html');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <SmartHRProvider>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </SmartHRProvider>
  </React.StrictMode>,
);
