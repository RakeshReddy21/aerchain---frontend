import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rfpAPI } from '../services/api';

function RFPCreate() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsedRFP, setParsedRFP] = useState(null);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([
    {
      type: 'assistant',
      content: "Hello! I'm your AI procurement assistant. Tell me what you need to procure in natural language, and I'll create a structured RFP for you.\n\nFor example: \"I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.\""
    }
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { type: 'user', content: userMessage }]);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const response = await rfpAPI.create(userMessage);
      const rfp = response.data.data;
      
      setParsedRFP(rfp);
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: "I've created an RFP based on your requirements. Here's what I understood:",
        rfpPreview: rfp
      }]);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create RFP. Please try again.';
      setError(errorMsg);
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: `Sorry, I encountered an error: ${errorMsg}. Please try again.`
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewRFP = () => {
    if (parsedRFP) {
      navigate(`/rfps/${parsedRFP._id}`);
    }
  };

  const handleCreateAnother = () => {
    setParsedRFP(null);
    setMessages([messages[0]]);
  };

  return (
    <div className="rfp-create">
      <div className="page-header">
        <h1 className="page-title">
          <span>✨</span> Create New RFP
        </h1>
        <p className="page-subtitle">
          Describe your procurement needs in natural language
        </p>
      </div>

      <div className="chat-container">
        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-message ${msg.type}`}>
              <div className="message-bubble">
                {msg.content}
                {msg.rfpPreview && (
                  <div className="rfp-preview">
                    <h4>📋 RFP Preview</h4>
                    
                    <div className="rfp-field">
                      <div className="rfp-field-label">Title</div>
                      <div className="rfp-field-value">{msg.rfpPreview.title}</div>
                    </div>
                    
                    {msg.rfpPreview.description && (
                      <div className="rfp-field">
                        <div className="rfp-field-label">Description</div>
                        <div className="rfp-field-value">{msg.rfpPreview.description}</div>
                      </div>
                    )}
                    
                    <div className="rfp-field">
                      <div className="rfp-field-label">Budget</div>
                      <div className="rfp-field-value">
                        {msg.rfpPreview.budget 
                          ? `${msg.rfpPreview.currency || '$'}${msg.rfpPreview.budget.toLocaleString()}`
                          : 'Not specified'}
                      </div>
                    </div>
                    
                    {msg.rfpPreview.deliveryDays && (
                      <div className="rfp-field">
                        <div className="rfp-field-label">Delivery</div>
                        <div className="rfp-field-value">{msg.rfpPreview.deliveryDays} days</div>
                      </div>
                    )}
                    
                    {msg.rfpPreview.items && msg.rfpPreview.items.length > 0 && (
                      <div className="rfp-field">
                        <div className="rfp-field-label">Items</div>
                        <div className="items-list">
                          {msg.rfpPreview.items.map((item, i) => (
                            <div key={i} className="item-row">
                              <span>{item.name}</span>
                              <span className="text-muted">Qty: {item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {msg.rfpPreview.requirements && (
                      <>
                        {msg.rfpPreview.requirements.paymentTerms && (
                          <div className="rfp-field">
                            <div className="rfp-field-label">Payment Terms</div>
                            <div className="rfp-field-value">{msg.rfpPreview.requirements.paymentTerms}</div>
                          </div>
                        )}
                        {msg.rfpPreview.requirements.warranty && (
                          <div className="rfp-field">
                            <div className="rfp-field-label">Warranty</div>
                            <div className="rfp-field-value">{msg.rfpPreview.requirements.warranty}</div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="chat-message assistant">
              <div className="message-bubble">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                  Processing your request...
                </div>
              </div>
            </div>
          )}
        </div>

        {parsedRFP ? (
          <div className="chat-input-container">
            <button onClick={handleViewRFP} className="btn btn-primary">
              View RFP Details →
            </button>
            <button onClick={handleCreateAnother} className="btn btn-secondary">
              Create Another RFP
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="chat-input-container">
            <textarea
              className="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe what you need to procure..."
              disabled={loading}
              rows={2}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading || !input.trim()}
            >
              {loading ? 'Processing...' : 'Send'}
            </button>
          </form>
        )}
      </div>

      {error && (
        <div className="alert alert-error mt-2">
          <span>⚠️</span> {error}
        </div>
      )}

      <div className="tips-card mt-3">
        <h3>💡 Tips for better results:</h3>
        <ul>
          <li>Be specific about quantities and specifications</li>
          <li>Include your budget if you have one</li>
          <li>Mention delivery timeline requirements</li>
          <li>Specify payment terms and warranty needs</li>
        </ul>
      </div>

      <style>{`
        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .typing-indicator span {
          width: 8px;
          height: 8px;
          background: var(--text-muted);
          border-radius: 50%;
          animation: bounce 1.4s infinite;
        }
        
        .typing-indicator span:nth-child(2) {
          animation-delay: 0.2s;
        }
        
        .typing-indicator span:nth-child(3) {
          animation-delay: 0.4s;
        }
        
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-4px); }
        }
        
        .tips-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
        }
        
        .tips-card h3 {
          margin-bottom: 1rem;
        }
        
        .tips-card ul {
          list-style: none;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
        }
        
        .tips-card li {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
        }
        
        .tips-card li::before {
          content: '•';
          color: var(--accent-primary);
        }
        
        @media (max-width: 768px) {
          .tips-card ul {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default RFPCreate;

