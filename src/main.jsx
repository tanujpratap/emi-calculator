import React from 'react';
import ReactDOM from 'react-dom/client';
import EmiCalculator from './components/EmiCalculator.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <main>
      <EmiCalculator />
    </main>
  </React.StrictMode>
);
