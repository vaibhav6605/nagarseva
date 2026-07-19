import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { ComplaintProvider } from './context/ComplaintContext';
import ReportIssue from './pages/ReportIssue';
import TrackComplaints from './pages/TrackComplaints';
import SafetyHeatmap from './pages/SafetyHeatmap';
import SafeRoute from './pages/SafeRoute';
import WardDashboard from './pages/WardDashboard';

function App() {
  const navItems = [
    { path: '/', label: '🏘️ Report Issue' },
    { path: '/track', label: '📋 Track Complaints' },
    { path: '/heatmap', label: '🗺️ Safety Heatmap' },
    { path: '/route', label: '🛣️ Safe Route' },
    { path: '/dashboard', label: '📊 Ward Dashboard' },
  ];

  return (
    <ComplaintProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          {/* Header */}
          <header className="bg-gradient-to-r from-govt-blue to-govt-blue-light shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4">
              <div className="py-4 mb-4">
                <h1 className="text-2xl md:text-3xl font-bold text-white">
                  🏛️ NagarSeva - Civic Grievance Platform
                </h1>
                <p className="text-blue-100 text-sm mt-1">Empowering Citizens, Improving Cities</p>
              </div>

              {/* Navigation Tabs */}
              <nav className="flex flex-wrap gap-1 md:gap-2 border-t border-blue-400 pt-3">
                {navItems.map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `px-3 md:px-4 py-2 rounded-t-lg font-semibold text-sm md:text-base transition ${
                        isActive
                          ? 'bg-white text-govt-blue shadow-md'
                          : 'text-blue-100 hover:text-white hover:bg-blue-500'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<ReportIssue />} />
              <Route path="/track" element={<TrackComplaints />} />
              <Route path="/heatmap" element={<SafetyHeatmap />} />
              <Route path="/route" element={<SafeRoute />} />
              <Route path="/dashboard" element={<WardDashboard />} />
            </Routes>
          </main>

          {/* Footer */}
          <footer className="bg-gray-800 text-white py-6 px-4 mt-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="font-bold mb-2">About NagarSeva</h3>
                  <p className="text-gray-400 text-sm">
                    A civic grievance reporting platform empowering citizens to report and track municipal issues for a better city.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold mb-2">Features</h3>
                  <ul className="text-gray-400 text-sm space-y-1">
                    <li>✓ AI-powered issue classification</li>
                    <li>✓ Real-time safety heatmaps</li>
                    <li>✓ Auto-escalation system</li>
                    <li>✓ Safe route recommendations</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold mb-2">Contact</h3>
                  <p className="text-gray-400 text-sm">
                    Email: support@nagarseva.gov.in
                    <br />
                    Helpline: 1234-NagarSeva
                  </p>
                </div>
              </div>
              <div className="border-t border-gray-700 mt-6 pt-6 text-center text-gray-400 text-sm">
                <p>&copy; 2024 NagarSeva - All rights reserved. Made with ❤️ for citizen empowerment.</p>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </ComplaintProvider>
  );
}

export default App;
