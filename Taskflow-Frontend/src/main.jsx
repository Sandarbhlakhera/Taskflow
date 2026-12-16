// import { StrictMode } from 'react';
import {BrowserRouter} from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx'
import { TimerProvider } from './context/TimerContext.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <AuthProvider>
    <TimerProvider>
      <App/>
    </TimerProvider>
  </AuthProvider>
  </BrowserRouter>
);
