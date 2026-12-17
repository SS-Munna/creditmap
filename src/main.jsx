import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { moveDeviceData } from './storage.js';
import App from './App.jsx';
import './styles.css';

// Data an older build left on the device moves into this tab before anything is read.
moveDeviceData();

createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>);
