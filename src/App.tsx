/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { SocketProvider } from './store/SocketContext';
import { AuthProvider } from './store/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import Splash from './components/screens/Splash';
import Dashboard from './components/screens/Dashboard';
import Remote from './components/screens/Remote';
import Settings from './components/screens/Settings';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SocketProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Splash />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/remote/:id" element={<Remote />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </SocketProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
