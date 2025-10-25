import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import App from './App';
import Success from './Success';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/success" element={<Success />} />
        <Route path="/cancel" element={<div style={{padding: '40px', textAlign: 'center'}}><h1>Payment Cancelled</h1><p>You cancelled the payment process.</p><button onClick={() => window.location.href = '/'}>Return to Home</button></div>} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

