import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { rfpAPI } from '../services/api';

function CompareProposals() {
  const { id } = useParams();
  const [rfp, setRfp] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [rfpRes, proposalsRes] = await Promise.all([
        rfpAPI.getById(id),
        rfpAPI.getProposals(id)
      ]);

      setRfp(rfpRes.data.data);
      setProposals(proposalsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCompare = async () => {
    setComparing(true);
    try {
      const response = await rfpAPI.compare(id);
      setComparison(response.data.data);
    } catch (error) {
      console.error('Error comparing proposals:', error);
      alert('Failed to compare proposals: ' + (error.response?.data?.message || error.message));
    } finally {
      setComparing(false);
    }
  };

  const getScoreClass = (score) => {
    if (score >= 70) return 'score-high';
    if (score >= 40) return 'score-medium';
    return 'score-low';
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading comparison data...</p>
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

  const parsedProposals = proposals.filter(p => p.isParsingComplete);

  return (
    <div className="compare-page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/rfps">RFPs</Link> / <Link to={`/rfps/${id}`}>{rfp.title}</Link> / Compare
          </div>
          <h1 className="page-title">
            <span>📊</span> Compare Proposals
          </h1>
          <p className="page-subtitle">
            AI-powered analysis and recommendations
          </p>
        </div>
        <Link to={`/rfps/${id}`} className="btn btn-secondary">
          ← Back to RFP
        </Link>
      </div>

      {parsedProposals.length < 1 ? (
        <div className="alert alert-warning">
          <span>⚠️</span>
          <div>
            <strong>Not enough proposals to compare</strong>
            <p>You need at least one parsed proposal to generate a comparison.</p>
          </div>
        </div>
      ) : (
        <>
          {/* RFP Summary */}
          <div className="card mb-3">
            <h3 className="card-title mb-2">RFP Requirements</h3>
            <div className="rfp-summary-grid">
              <div className="summary-item">
                <span className="summary-label">Budget</span>
                <span className="summary-value font-mono">
                  {rfp.budget ? `$${rfp.budget.toLocaleString()}` : 'Not specified'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Delivery</span>
                <span className="summary-value">
                  {rfp.deliveryDays ? `${rfp.deliveryDays} days` : 'Not specified'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Items</span>
                <span className="summary-value">{rfp.items?.length || 0} items</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Proposals</span>
                <span className="summary-value">{parsedProposals.length}</span>
              </div>
            </div>
          </div>

          {/* Proposals Grid */}
          <div className="proposals-comparison-grid">
            {parsedProposals.map(proposal => (
              <div key={proposal._id} className="proposal-compare-card card">
                <div className="vendor-header">
                  <h3>{proposal.vendorId?.name || 'Unknown Vendor'}</h3>
                  <p className="text-muted">{proposal.vendorId?.email}</p>
                </div>

                {proposal.scores?.overallScore ? (
                  <div className={`score-circle ${getScoreClass(proposal.scores.overallScore)}`}>
                    {proposal.scores.overallScore}
                  </div>
                ) : (
                  <div className="score-circle score-medium">?</div>
                )}

                <div className="proposal-metrics">
                  <div className="metric">
                    <span className="metric-label">Total Price</span>
                    <span className="metric-value font-mono">
                      ${proposal.parsedData?.totalPrice?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Delivery</span>
                    <span className="metric-value">
                      {proposal.parsedData?.deliveryTimeline || 
                       (proposal.parsedData?.deliveryDays ? `${proposal.parsedData.deliveryDays} days` : 'N/A')}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Payment</span>
                    <span className="metric-value">
                      {proposal.parsedData?.paymentTerms || 'N/A'}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Warranty</span>
                    <span className="metric-value">
                      {proposal.parsedData?.warranty || 'N/A'}
                    </span>
                  </div>
                </div>

                {proposal.scores && (
                  <div className="score-breakdown">
                    <div className="score-item">
                      <span>Price</span>
                      <div className="score-bar">
                        <div 
                          className="score-fill" 
                          style={{ width: `${proposal.scores.priceScore || 0}%` }}
                        ></div>
                      </div>
                      <span>{proposal.scores.priceScore || 0}</span>
                    </div>
                    <div className="score-item">
                      <span>Delivery</span>
                      <div className="score-bar">
                        <div 
                          className="score-fill" 
                          style={{ width: `${proposal.scores.deliveryScore || 0}%` }}
                        ></div>
                      </div>
                      <span>{proposal.scores.deliveryScore || 0}</span>
                    </div>
                    <div className="score-item">
                      <span>Terms</span>
                      <div className="score-bar">
                        <div 
                          className="score-fill" 
                          style={{ width: `${proposal.scores.termsScore || 0}%` }}
                        ></div>
                      </div>
                      <span>{proposal.scores.termsScore || 0}</span>
                    </div>
                  </div>
                )}

                {proposal.scores?.pros && proposal.scores.pros.length > 0 && (
                  <div className="pros-cons-section">
                    <h4 className="text-success">✓ Pros</h4>
                    <ul className="pros-list">
                      {proposal.scores.pros.map((pro, idx) => (
                        <li key={idx}>{pro}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {proposal.scores?.cons && proposal.scores.cons.length > 0 && (
                  <div className="pros-cons-section">
                    <h4 className="text-error">✗ Cons</h4>
                    <ul className="cons-list">
                      {proposal.scores.cons.map((con, idx) => (
                        <li key={idx}>{con}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Compare Button */}
          {!comparison && (
            <div className="text-center mt-3">
              <button 
                onClick={handleCompare}
                className="btn btn-primary btn-lg"
                disabled={comparing || parsedProposals.length < 1}
              >
                {comparing ? (
                  <>
                    <span className="spinner" style={{ width: 20, height: 20, marginRight: 8 }}></span>
                    Analyzing with AI...
                  </>
                ) : (
                  <>🤖 Generate AI Comparison & Recommendation</>
                )}
              </button>
            </div>
          )}

          {/* AI Recommendation */}
          {comparison && comparison.recommendation && (
            <div className="recommendation-box mt-3">
              <h3 className="recommendation-title">
                <span>🏆</span> AI Recommendation
              </h3>
              
              <div className="recommended-vendor">
                <h4>Recommended: {comparison.recommendation.recommendedVendorName}</h4>
                <p>{comparison.recommendation.reasoning}</p>
              </div>

              {comparison.recommendation.risks && comparison.recommendation.risks.length > 0 && (
                <div className="risks-section mt-2">
                  <h4 className="text-warning">⚠️ Risks to Consider</h4>
                  <ul>
                    {comparison.recommendation.risks.map((risk, idx) => (
                      <li key={idx}>{risk}</li>
                    ))}
                  </ul>
                </div>
              )}

              {comparison.recommendation.alternativeOption && (
                <div className="alternative mt-2">
                  <h4>Alternative Option</h4>
                  <p>{comparison.recommendation.alternativeOption}</p>
                </div>
              )}
            </div>
          )}

          {/* Comparison Analysis */}
          {comparison && comparison.comparison && (
            <div className="card mt-3">
              <h3 className="card-title mb-2">📈 Detailed Analysis</h3>
              
              <div className="analysis-section">
                <h4>Summary</h4>
                <p>{comparison.comparison.summary}</p>
              </div>

              {comparison.comparison.priceAnalysis && (
                <div className="analysis-section">
                  <h4>💰 Price Analysis</h4>
                  <p>{comparison.comparison.priceAnalysis}</p>
                </div>
              )}

              {comparison.comparison.deliveryAnalysis && (
                <div className="analysis-section">
                  <h4>🚚 Delivery Analysis</h4>
                  <p>{comparison.comparison.deliveryAnalysis}</p>
                </div>
              )}

              {comparison.comparison.termsAnalysis && (
                <div className="analysis-section">
                  <h4>📋 Terms Analysis</h4>
                  <p>{comparison.comparison.termsAnalysis}</p>
                </div>
              )}
            </div>
          )}
        </>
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
        
        .rfp-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }
        
        .summary-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .summary-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
        }
        
        .summary-value {
          font-size: 1.25rem;
          font-weight: 600;
        }
        
        .proposals-comparison-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 1.5rem;
        }
        
        .proposal-compare-card {
          display: flex;
          flex-direction: column;
        }
        
        .vendor-header {
          text-align: center;
          margin-bottom: 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border);
        }
        
        .vendor-header h3 {
          margin-bottom: 0.25rem;
        }
        
        .proposal-metrics {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin: 1.5rem 0;
        }
        
        .metric {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .metric-label {
          font-size: 0.6875rem;
          color: var(--text-muted);
          text-transform: uppercase;
        }
        
        .metric-value {
          font-weight: 600;
        }
        
        .score-breakdown {
          background: var(--bg-secondary);
          border-radius: var(--radius-sm);
          padding: 1rem;
          margin: 1rem 0;
        }
        
        .score-item {
          display: grid;
          grid-template-columns: 60px 1fr 30px;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.5rem;
        }
        
        .score-item:last-child {
          margin-bottom: 0;
        }
        
        .score-item span:first-child {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        
        .score-item span:last-child {
          font-family: 'Space Mono', monospace;
          font-size: 0.75rem;
        }
        
        .score-bar {
          height: 6px;
          background: var(--bg-tertiary);
          border-radius: 3px;
          overflow: hidden;
        }
        
        .score-fill {
          height: 100%;
          background: var(--gradient-1);
          border-radius: 3px;
          transition: width 0.5s ease;
        }
        
        .pros-cons-section {
          margin-top: 1rem;
        }
        
        .pros-cons-section h4 {
          font-size: 0.875rem;
          margin-bottom: 0.5rem;
        }
        
        .pros-cons-section ul {
          list-style: none;
          font-size: 0.875rem;
        }
        
        .pros-cons-section li {
          padding: 0.25rem 0;
        }
        
        .recommended-vendor {
          background: var(--bg-secondary);
          border-radius: var(--radius-sm);
          padding: 1.25rem;
        }
        
        .recommended-vendor h4 {
          margin-bottom: 0.5rem;
          color: var(--accent-secondary);
        }
        
        .risks-section ul,
        .alternative {
          padding-left: 1.5rem;
        }
        
        .analysis-section {
          margin-bottom: 1.5rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--border);
        }
        
        .analysis-section:last-child {
          margin-bottom: 0;
          padding-bottom: 0;
          border-bottom: none;
        }
        
        .analysis-section h4 {
          margin-bottom: 0.5rem;
          color: var(--text-secondary);
        }
        
        @media (max-width: 768px) {
          .rfp-summary-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}

export default CompareProposals;

