import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { rfpAPI } from '../services/api';

function RFPList() {
  const [rfps, setRfps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchRFPs();
  }, []);

  const fetchRFPs = async () => {
    try {
      const response = await rfpAPI.getAll();
      setRfps(response.data.data || []);
    } catch (error) {
      console.error('Error fetching RFPs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (window.confirm('Are you sure you want to delete this RFP?')) {
      try {
        await rfpAPI.delete(id);
        setRfps(rfps.filter(r => r._id !== id));
      } catch (error) {
        console.error('Error deleting RFP:', error);
        alert('Failed to delete RFP');
      }
    }
  };

  const filteredRFPs = rfps.filter(rfp => {
    if (filter === 'all') return true;
    return rfp.status === filter;
  });

  const statusCounts = {
    all: rfps.length,
    draft: rfps.filter(r => r.status === 'draft').length,
    sent: rfps.filter(r => r.status === 'sent').length,
    responses_received: rfps.filter(r => r.status === 'responses_received').length,
    evaluated: rfps.filter(r => r.status === 'evaluated').length
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading RFPs...</p>
      </div>
    );
  }

  return (
    <div className="rfp-list-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span>📄</span> RFPs
          </h1>
          <p className="page-subtitle">
            Manage your procurement requests
          </p>
        </div>
        <Link to="/rfps/create" className="btn btn-primary">
          <span>➕</span> Create RFP
        </Link>
      </div>

      <div className="tabs">
        <button 
          className={`tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({statusCounts.all})
        </button>
        <button 
          className={`tab ${filter === 'draft' ? 'active' : ''}`}
          onClick={() => setFilter('draft')}
        >
          Draft ({statusCounts.draft})
        </button>
        <button 
          className={`tab ${filter === 'sent' ? 'active' : ''}`}
          onClick={() => setFilter('sent')}
        >
          Sent ({statusCounts.sent})
        </button>
        <button 
          className={`tab ${filter === 'responses_received' ? 'active' : ''}`}
          onClick={() => setFilter('responses_received')}
        >
          Responses ({statusCounts.responses_received})
        </button>
        <button 
          className={`tab ${filter === 'evaluated' ? 'active' : ''}`}
          onClick={() => setFilter('evaluated')}
        >
          Evaluated ({statusCounts.evaluated})
        </button>
      </div>

      {filteredRFPs.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">📋</div>
          <h3 className="empty-title">No RFPs found</h3>
          <p className="empty-text">
            {filter === 'all' 
              ? "Create your first RFP to get started"
              : `No RFPs with status "${filter.replace('_', ' ')}"`}
          </p>
          {filter === 'all' && (
            <Link to="/rfps/create" className="btn btn-primary">
              Create RFP
            </Link>
          )}
        </div>
      ) : (
        <div className="rfp-grid">
          {filteredRFPs.map(rfp => (
            <Link to={`/rfps/${rfp._id}`} key={rfp._id} className="rfp-card card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{rfp.title}</h3>
                  <p className="card-subtitle">
                    Created {new Date(rfp.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`status-badge ${rfp.status}`}>
                  {rfp.status.replace('_', ' ')}
                </span>
              </div>
              
              <div className="rfp-card-body">
                <div className="rfp-meta">
                  <div className="meta-item">
                    <span className="meta-label">Budget</span>
                    <span className="meta-value">
                      {rfp.budget ? `$${rfp.budget.toLocaleString()}` : 'TBD'}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Items</span>
                    <span className="meta-value">{rfp.items?.length || 0}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Vendors</span>
                    <span className="meta-value">{rfp.selectedVendors?.length || 0}</span>
                  </div>
                  {rfp.deliveryDays && (
                    <div className="meta-item">
                      <span className="meta-label">Delivery</span>
                      <span className="meta-value">{rfp.deliveryDays} days</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="rfp-card-footer">
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={(e) => handleDelete(rfp._id, e)}
                >
                  🗑️ Delete
                </button>
                <span className="view-details">View Details →</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        
        .rfp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }
        
        .rfp-card {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          color: inherit;
        }
        
        .rfp-card-body {
          flex: 1;
          margin: 1rem 0;
        }
        
        .rfp-meta {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }
        
        .meta-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .meta-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .meta-value {
          font-weight: 600;
          font-family: 'Space Mono', monospace;
        }
        
        .rfp-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1rem;
          border-top: 1px solid var(--border);
        }
        
        .view-details {
          color: var(--accent-secondary);
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}

export default RFPList;

