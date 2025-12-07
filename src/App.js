import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import RFPCreate from './pages/RFPCreate';
import RFPDetail from './pages/RFPDetail';
import RFPList from './pages/RFPList';
import VendorList from './pages/VendorList';
import CompareProposals from './pages/CompareProposals';
import './App.css';

function Navigation() {
  const location = useLocation();
  
  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">
          <span className="brand-icon">📋</span>
          <span className="brand-text">RFP Manager</span>
        </Link>
      </div>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${isActive('/') && location.pathname === '/' ? 'active' : ''}`}>
          <span className="nav-icon">🏠</span> Dashboard
        </Link>
        <Link to="/rfps" className={`nav-link ${isActive('/rfps') ? 'active' : ''}`}>
          <span className="nav-icon">📄</span> RFPs
        </Link>
        <Link to="/vendors" className={`nav-link ${isActive('/vendors') ? 'active' : ''}`}>
          <span className="nav-icon">👥</span> Vendors
        </Link>
        <Link to="/rfps/create" className="nav-link create-btn">
          <span className="nav-icon">➕</span> Create RFP
        </Link>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/rfps" element={<RFPList />} />
            <Route path="/rfps/create" element={<RFPCreate />} />
            <Route path="/rfps/:id" element={<RFPDetail />} />
            <Route path="/rfps/:id/compare" element={<CompareProposals />} />
            <Route path="/vendors" element={<VendorList />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
