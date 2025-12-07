import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { rfpAPI, vendorAPI, proposalAPI } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalRFPs: 0,
    activeRFPs: 0,
    totalVendors: 0,
    pendingProposals: 0
  });
  const [recentRFPs, setRecentRFPs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [rfpsRes, vendorsRes, proposalsRes] = await Promise.all([
        rfpAPI.getAll(),
        vendorAPI.getAll(),
        proposalAPI.getAll()
      ]);

      const rfps = rfpsRes.data.data || [];
      const vendors = vendorsRes.data.data || [];
      const proposals = proposalsRes.data.data || [];

      setStats({
        totalRFPs: rfps.length,
        activeRFPs: rfps.filter(r => r.status !== 'closed' && r.status !== 'awarded').length,
        totalVendors: vendors.length,
        pendingProposals: proposals.filter(p => p.status === 'received' || p.status === 'parsed').length
      });

      setRecentRFPs(rfps.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">
          <span>👋</span> Welcome to RFP Manager
        </h1>
        <p className="page-subtitle">
          AI-powered procurement management at your fingertips
        </p>
      </div>

      <div className="grid grid-4 mb-3">
        <div className="stat-card">
          <div className="stat-icon">📄</div>
          <div className="stat-value">{stats.totalRFPs}</div>
          <div className="stat-label">Total RFPs</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔄</div>
          <div className="stat-value">{stats.activeRFPs}</div>
          <div className="stat-label">Active RFPs</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{stats.totalVendors}</div>
          <div className="stat-label">Vendors</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📬</div>
          <div className="stat-value">{stats.pendingProposals}</div>
          <div className="stat-label">Pending Proposals</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent RFPs</h3>
              <p className="card-subtitle">Your latest procurement requests</p>
            </div>
            <Link to="/rfps" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          
          {recentRFPs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p className="empty-title">No RFPs yet</p>
              <p className="empty-text">Create your first RFP to get started</p>
              <Link to="/rfps/create" className="btn btn-primary">
                Create RFP
              </Link>
            </div>
          ) : (
            <div className="rfp-list">
              {recentRFPs.map(rfp => (
                <Link to={`/rfps/${rfp._id}`} key={rfp._id} className="rfp-list-item">
                  <div className="rfp-list-content">
                    <h4>{rfp.title}</h4>
                    <p className="text-muted">
                      {rfp.budget ? `$${rfp.budget.toLocaleString()}` : 'Budget TBD'} • 
                      {rfp.items?.length || 0} items
                    </p>
                  </div>
                  <span className={`status-badge ${rfp.status}`}>
                    {rfp.status.replace('_', ' ')}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Quick Actions</h3>
              <p className="card-subtitle">Common tasks and shortcuts</p>
            </div>
          </div>
          
          <div className="quick-actions">
            <Link to="/rfps/create" className="quick-action-card">
              <span className="quick-action-icon">✨</span>
              <div>
                <h4>Create New RFP</h4>
                <p>Start a new procurement request using natural language</p>
              </div>
            </Link>
            
            <Link to="/vendors" className="quick-action-card">
              <span className="quick-action-icon">👤</span>
              <div>
                <h4>Manage Vendors</h4>
                <p>Add or update your vendor database</p>
              </div>
            </Link>
            
            <Link to="/rfps" className="quick-action-card">
              <span className="quick-action-icon">📊</span>
              <div>
                <h4>View All RFPs</h4>
                <p>Check status and manage existing RFPs</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .rfp-list {
          display: flex;
          flex-direction: column;
        }
        
        .rfp-list-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          text-decoration: none;
          color: inherit;
          border-radius: var(--radius-sm);
          transition: background 0.2s ease;
        }
        
        .rfp-list-item:hover {
          background: var(--bg-secondary);
        }
        
        .rfp-list-item h4 {
          margin-bottom: 0.25rem;
        }
        
        .quick-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        
        .quick-action-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          text-decoration: none;
          color: inherit;
          transition: all 0.2s ease;
        }
        
        .quick-action-card:hover {
          border-color: var(--accent-primary);
          transform: translateX(4px);
        }
        
        .quick-action-icon {
          font-size: 1.5rem;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
        }
        
        .quick-action-card h4 {
          margin-bottom: 0.25rem;
          font-size: 1rem;
        }
        
        .quick-action-card p {
          color: var(--text-secondary);
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  );
}

export default Dashboard;

