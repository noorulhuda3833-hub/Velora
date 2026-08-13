import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import AppRoot from './AppRoot';

import '../css/app.css';

const rootElement = document.getElementById('app');

if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <BrowserRouter>
                <AppRoot />
            </BrowserRouter>
        </React.StrictMode>
    );
}