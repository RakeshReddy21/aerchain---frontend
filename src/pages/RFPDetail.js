import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { rfpAPI, vendorAPI, proposalAPI } from '../services/api';

function RFPDetail() {
  const { id } = useParams();
  const [rfp, setRfp] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simulateVendor, setSimulateVendor] = useState('');
  const [simulateText, setSimulateText] = useState('');
  const [simulating, setSimulating] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [rfpRes, vendorsRes, proposalsRes] = await Promise.all([
        rfpAPI.getById(id),
        vendorAPI.getAll(),
        rfpAPI.getProposals(id)
      ]);

      const rfpData = rfpRes.data.data;
      setRfp(rfpData);
      setVendors(vendorsRes.data.data || []);
      setProposals(proposalsRes.data.data || []);
      setSelectedVendors(rfpData.selectedVendors?.map(v => v._id) || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleVendorSelect = (vendorId) => {
    setSelectedVendors(prev => 
      prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const handleSaveVendors = async () => {
    try {
      await rfpAPI.selectVendors(id, selectedVendors);
      fetchData();
      alert('Vendors updated successfully!');
    } catch (error) {
      console.error('Error saving vendors:', error);
      alert('Failed to save vendors');
    }
  };

  const handleSendRFP = async () => {
    if (selectedVendors.length === 0) {
      alert('Please select at least one vendor');
      return;
    }

    setSending(true);
    try {
      // First save the selected vendors
      await rfpAPI.selectVendors(id, selectedVendors);
      // Then send the RFP
      const response = await rfpAPI.send(id);
      alert(`RFP sent to ${response.data.data.results.length} vendors!`);
      fetchData();
    } catch (error) {
      console.error('Error sending RFP:', error);
      alert('Failed to send RFP: ' + (error.response?.data?.message || error.message));
    } finally {
      setSending(false);
    }
  };

  const handleSimulateProposal = async () => {
    if (!simulateVendor || !simulateText.trim()) {
      alert('Please select a vendor and enter proposal text');
      return;
    }

    setSimulating(true);
    try {
      await proposalAPI.simulate(id, simulateVendor, simulateText);
      setShowSimulateModal(false);
      setSimulateVendor('');
      setSimulateText('');
      fetchData();
      alert('Proposal simulated and parsed successfully!');
    } catch (error) {
      console.error('Error simulating proposal:', error);
      alert('Failed to simulate proposal: ' + (error.response?.data?.message || error.message));
    } finally {
      setSimulating(false);
    }
  };

  const handleParseProposal = async (proposalId) => {
    try {
      await proposalAPI.parse(proposalId);
      fetchData();
      alert('Proposal parsed successfully!');
    } catch (error) {
      console.error('Error parsing proposal:', error);
      alert('Failed to parse proposal');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading RFP details...</p>
      </div>
    );
  }

  if (!rfp) {
    return (
      <div className="empty-state card">
        <div className="empty-icon">❌</div>
        <h3 className="empty-title">RFP not found</h3>
        <Link to="/rfps" className="btn btn-primary">Back to RFPs</Link>
      </div>
    );
  }

  return (
    <div className="rfp-detail">
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/rfps">RFPs</Link> / {rfp.title}
          </div>
          <h1 className="page-title">
            <span>📄</span> {rfp.title}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className={`status-badge ${rfp.status}`}>
              {rfp.status.replace('_', ' ')}
            </span>
            <span className="text-muted">
              Created {new Date(rfp.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="action-group">
          {proposals.length > 0 && (
            <Link to={`/rfps/${id}/compare`} className="btn btn-primary">
              📊 Compare Proposals
            </Link>
          )}
        </div>
      </div>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          Details
        </button>
        <button 
          className={`tab ${activeTab === 'vendors' ? 'active' : ''}`}
          onClick={() => setActiveTab('vendors')}
        >
          Vendors ({selectedVendors.length})
        </button>
        <button 
          className={`tab ${activeTab === 'proposals' ? 'active' : ''}`}
          onClick={() => setActiveTab('proposals')}
        >
          Proposals ({proposals.length})
        </button>
      </div>

      {activeTab === 'details' && (
        <div className="grid grid-2">
          <div className="card">
            <h3 className="card-title mb-2">RFP Information</h3>
            
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Budget</span>
                <span className="detail-value font-mono">
                  {rfp.budget ? `${rfp.currency || '$'}${rfp.budget.toLocaleString()}` : 'Not specified'}
                </span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">Delivery Timeline</span>
                <span className="detail-value">
                  {rfp.deliveryDays ? `${rfp.deliveryDays} days` : 'Not specified'}
                </span>
              </div>
              
              {rfp.deadline && (
                <div className="detail-item">
                  <span className="detail-label">Deadline</span>
                  <span className="detail-value">
                    {new Date(rfp.deadline).toLocaleDateString()}
                  </span>
                </div>
              )}
              
              {rfp.requirements?.paymentTerms && (
                <div className="detail-item">
                  <span className="detail-label">Payment Terms</span>
                  <span className="detail-value">{rfp.requirements.paymentTerms}</span>
                </div>
              )}
              
              {rfp.requirements?.warranty && (
                <div className="detail-item">
                  <span className="detail-label">Warranty</span>
                  <span className="detail-value">{rfp.requirements.warranty}</span>
                </div>
              )}
            </div>

            {rfp.description && (
              <div className="mt-3">
                <h4 className="text-muted mb-1">Description</h4>
                <p>{rfp.description}</p>
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="card-title mb-2">Items Required</h3>
            
            {rfp.items && rfp.items.length > 0 ? (
              <div className="items-table">
                {rfp.items.map((item, idx) => (
                  <div key={idx} className="item-row-detail">
                    <div className="item-info">
                      <span className="item-name">{item.name}</span>
                      {item.specifications && (
                        <span className="item-specs">{item.specifications}</span>
                      )}
                    </div>
                    <span className="item-qty">Qty: {item.quantity}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No items specified</p>
            )}

            <div className="original-input mt-3">
              <h4 className="text-muted mb-1">Original Input</h4>
              <p className="text-muted" style={{ fontSize: '0.875rem', fontStyle: 'italic' }}>
                "{rfp.originalInput}"
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vendors' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Select Vendors</h3>
              <p className="card-subtitle">Choose vendors to send this RFP to</p>
            </div>
            <div className="action-group">
              <button onClick={handleSaveVendors} className="btn btn-secondary">
                Save Selection
              </button>
              <button 
                onClick={handleSendRFP} 
                className="btn btn-primary"
                disabled={sending || selectedVendors.length === 0}
              >
                {sending ? 'Sending...' : '📧 Send RFP to Vendors'}
              </button>
            </div>
          </div>

          {vendors.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h3 className="empty-title">No vendors found</h3>
              <p className="empty-text">Add vendors first before sending RFPs</p>
              <Link to="/vendors" className="btn btn-primary">Manage Vendors</Link>
            </div>
          ) : (
            <div className="vendor-select-grid">
              {vendors.map(vendor => (
                <div 
                  key={vendor._id}
                  className={`vendor-select-card ${selectedVendors.includes(vendor._id) ? 'selected' : ''}`}
                  onClick={() => handleVendorSelect(vendor._id)}
                >
                  <div className="vendor-checkbox">
                    <input 
                      type="checkbox" 
                      checked={selectedVendors.includes(vendor._id)}
                      onChange={() => {}}
                    />
                    <div className="vendor-info">
                      <h4>{vendor.name}</h4>
                      <p>{vendor.email}</p>
                      {vendor.company && <p>{vendor.company}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'proposals' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Received Proposals</h3>
              <p className="card-subtitle">Vendor responses to this RFP</p>
            </div>
            <button 
              onClick={() => setShowSimulateModal(true)} 
              className="btn btn-secondary"
            >
              ➕ Simulate Vendor Response
            </button>
          </div>

          {proposals.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📬</div>
              <h3 className="empty-title">No proposals yet</h3>
              <p className="empty-text">
                {rfp.status === 'draft' 
                  ? 'Send the RFP to vendors first'
                  : 'Waiting for vendor responses'}
              </p>
              <button 
                onClick={() => setShowSimulateModal(true)} 
                className="btn btn-secondary"
              >
                Simulate a Response (Demo)
              </button>
            </div>
          ) : (
            <div className="proposals-list">
              {proposals.map(proposal => (
                <div key={proposal._id} className="proposal-card">
                  <div className="proposal-header">
                    <div>
                      <h4>{proposal.vendorId?.name || 'Unknown Vendor'}</h4>
                      <p className="text-muted">{proposal.vendorId?.email}</p>
                    </div>
                    <span className={`status-badge ${proposal.status}`}>
                      {proposal.status}
                    </span>
                  </div>
                  
                  {proposal.parsedData && (
                    <div className="proposal-parsed">
                      <div className="parsed-grid">
                        <div className="parsed-item">
                          <span className="parsed-label">Total Price</span>
                          <span className="parsed-value font-mono">
                            ${proposal.parsedData.totalPrice?.toLocaleString() || 'N/A'}
                          </span>
                        </div>
                        <div className="parsed-item">
                          <span className="parsed-label">Delivery</span>
                          <span className="parsed-value">
                            {proposal.parsedData.deliveryTimeline || proposal.parsedData.deliveryDays + ' days' || 'N/A'}
                          </span>
                        </div>
                        <div className="parsed-item">
                          <span className="parsed-label">Payment Terms</span>
                          <span className="parsed-value">
                            {proposal.parsedData.paymentTerms || 'N/A'}
                          </span>
                        </div>
                        <div className="parsed-item">
                          <span className="parsed-label">Warranty</span>
                          <span className="parsed-value">
                            {proposal.parsedData.warranty || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="proposal-footer">
                    <span className="text-muted">
                      Received: {new Date(proposal.receivedAt).toLocaleString()}
                    </span>
                    {!proposal.isParsingComplete && (
                      <button 
                        onClick={() => handleParseProposal(proposal._id)}
                        className="btn btn-secondary btn-sm"
                      >
                        🤖 Parse with AI
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Simulate Proposal Modal */}
      {showSimulateModal && (
        <div className="modal-overlay" onClick={() => setShowSimulateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Simulate Vendor Response</h3>
              <button className="modal-close" onClick={() => setShowSimulateModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <p className="text-muted mb-2">
                For demo purposes, you can simulate a vendor proposal response. The AI will parse it automatically.
              </p>
              
              <div className="form-group">
                <label className="form-label">Select Vendor</label>
                <select 
                  className="form-select"
                  value={simulateVendor}
                  onChange={(e) => setSimulateVendor(e.target.value)}
                >
                  <option value="">Choose a vendor...</option>
                  {vendors.filter(v => selectedVendors.includes(v._id)).map(vendor => (
                    <option key={vendor._id} value={vendor._id}>
                      {vendor.name} ({vendor.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Proposal Text</label>
                <textarea
                  className="form-textarea"
                  value={simulateText}
                  onChange={(e) => setSimulateText(e.target.value)}
                  placeholder="Enter the vendor's proposal response...&#10;&#10;Example:&#10;Thank you for your RFP. We are pleased to submit our proposal.&#10;&#10;Laptops (20 units): $800 each = $16,000&#10;Monitors (15 units): $350 each = $5,250&#10;&#10;Total: $21,250&#10;Delivery: Within 21 days&#10;Payment: Net 30&#10;Warranty: 2 years"
                  rows={10}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowSimulateModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleSimulateProposal}
                disabled={simulating || !simulateVendor || !simulateText.trim()}
              >
                {simulating ? 'Simulating...' : 'Simulate & Parse'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .breadcrumb {
          font-size: 0.875rem;
          color: var(--text-muted);
          margin-bottom: 0.5rem;
        }
        
        .breadcrumb a {
          color: var(--accent-secondary);
          text-decoration: none;
        }
        
        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }
        
        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .detail-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .detail-value {
          font-size: 1.125rem;
          font-weight: 600;
        }
        
        .items-table {
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          overflow: hidden;
        }
        
        .item-row-detail {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          border-bottom: 1px solid var(--border);
        }
        
        .item-row-detail:last-child {
          border-bottom: none;
        }
        
        .item-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .item-name {
          font-weight: 500;
        }
        
        .item-specs {
          font-size: 0.875rem;
          color: var(--text-muted);
        }
        
        .item-qty {
          font-family: 'Space Mono', monospace;
          background: var(--bg-secondary);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-sm);
        }
        
        .proposals-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .proposal-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 1.25rem;
        }
        
        .proposal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }
        
        .proposal-header h4 {
          margin-bottom: 0.25rem;
        }
        
        .proposal-parsed {
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
          padding: 1rem;
          margin-bottom: 1rem;
        }
        
        .parsed-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }
        
        .parsed-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .parsed-label {
          font-size: 0.6875rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .parsed-value {
          font-weight: 600;
        }
        
        .proposal-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1rem;
          border-top: 1px solid var(--border);
        }
        
        @media (max-width: 768px) {
          .detail-grid, .parsed-grid {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default RFPDetail;

