import React from 'react';
import ReactDOM from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './styles/global.css';
import { GoogleAuthProvider } from './context/GoogleAuthProvider.tsx';
import { AstryxRoot } from './components/AstryxRoot.tsx';
import App from './App.tsx';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GoogleAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AstryxRoot>
        <App />
      </AstryxRoot>
    </GoogleAuthProvider>
  </React.StrictMode>
);
