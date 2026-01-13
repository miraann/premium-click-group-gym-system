import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';

function App() {
  // We MUST provide a mock user, otherwise Dashboard.js might crash 
  // when trying to read user.username
  const mockUser = {
    username: "Admin",
    role: "super_admin",
    permissions: ["dashboard", "members", "gym"]
  };

  const handleLogout = () => console.log("Logout clicked");

  return (
    <Router>
      <Routes>
        {/* Ensure the path is exactly "/" */}
        <Route path="/" element={<Dashboard user={mockUser} onLogout={handleLogout} />} />
        
        {/* Add a fallback route to see if routing is working at all */}
        <Route path="*" element={<div>Page Not Found - Check your URL</div>} />
      </Routes>
    </Router>
  );
}

export default App;
