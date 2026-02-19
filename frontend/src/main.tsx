/**
 * 🚀 PONTO DE ENTRADA DO REACT
 * =============================
 * Este é o primeiro arquivo que o React executa.
 * Monta a aplicação no elemento #root do index.html
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
