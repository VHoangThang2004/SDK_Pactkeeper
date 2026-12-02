import React from 'react';
import ReactDOM from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './styles/global.css';
import { AstryxRoot } from './components/AstryxRoot.tsx';
import App from './App.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AstryxRoot>
      <App />
    </AstryxRoot>
  </React.StrictMode>
);
