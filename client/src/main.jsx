import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { SnackbarProvider } from 'notistack'
import { ShopProvider } from './context/ShopContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <SnackbarProvider autoHideDuration={2200} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
      <ShopProvider>
        <App />
      </ShopProvider>
    </SnackbarProvider>
  </BrowserRouter>,
)
