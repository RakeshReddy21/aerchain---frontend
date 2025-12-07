import React, { useState, useEffect } from 'react';
import { vendorAPI } from '../services/api';

function VendorList() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    categories: ''
  });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await vendorAPI.getAll();
      setVendors(response.data.data || []);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (vendor = null) => {
    if (vendor) {
      setEditingVendor(vendor);
      setFormData({
        name: vendor.name,
        email: vendor.email,
        company: vendor.company || '',
        phone: vendor.phone || '',
        categories: vendor.categories?.join(', ') || ''
      });
    } else {
      setEditingVendor(null);
      setFormData({
        name: '',
        email: '',
        company: '',
        phone: '',
        categories: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVendor(null);
    setFormData({
      name: '',
      email: '',
      company: '',
      phone: '',
      categories: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email) {
      alert('Name and email are required');
      return;
    }

    setSaving(true);
    try {
      const vendorData = {
        ...formData,
        categories: formData.categories 
          ? formData.categories.split(',').map(c => c.trim()).filter(c => c)
          : []
      };

      if (editingVendor) {
        await vendorAPI.update(editingVendor._id, vendorData);
      } else {
        await vendorAPI.create(vendorData);
      }

      handleCloseModal();
      fetchVendors();
    } catch (error) {
      console.error('Error saving vendor:', error);
      alert(error.response?.data?.message || 'Failed to save vendor');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      try {
        await vendorAPI.delete(id);
        setVendors(vendors.filter(v => v._id !== id));
      } catch (error) {
        console.error('Error deleting vendor:', error);
        alert('Failed to delete vendor');
      }
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    const searchLower = search.toLowerCase();
    return (
      vendor.name.toLowerCase().includes(searchLower) ||
      vendor.email.toLowerCase().includes(searchLower) ||
      (vendor.company && vendor.company.toLowerCase().includes(searchLower))
    );
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading vendors...</p>
      </div>
    );
  }

  return (
    <div className="vendor-list-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span>👥</span> Vendors
          </h1>
          <p className="page-subtitle">
            Manage your vendor database
          </p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <span>➕</span> Add Vendor
        </button>
      </div>

      <div className="search-bar mb-3">
        <input
          type="text"
          className="form-input"
          placeholder="Search vendors by name, email, or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredVendors.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">👥</div>
          <h3 className="empty-title">
            {search ? 'No vendors found' : 'No vendors yet'}
          </h3>
          <p className="empty-text">
            {search 
              ? 'Try a different search term'
              : 'Add your first vendor to start sending RFPs'}
          </p>
          {!search && (
            <button onClick={() => handleOpenModal()} className="btn btn-primary">
              Add Vendor
            </button>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Categories</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map(vendor => (
                <tr key={vendor._id}>
                  <td>
                    <strong>{vendor.name}</strong>
                  </td>
                  <td>{vendor.email}</td>
                  <td>{vendor.company || '-'}</td>
                  <td>{vendor.phone || '-'}</td>
                  <td>
                    {vendor.categories && vendor.categories.length > 0 ? (
                      <div className="category-tags">
                        {vendor.categories.map((cat, idx) => (
                          <span key={idx} className="category-tag">{cat}</span>
                        ))}
                      </div>
                    ) : '-'}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        onClick={() => handleOpenModal(vendor)}
                        className="btn btn-secondary btn-sm"
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(vendor._id)}
                        className="btn btn-danger btn-sm"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Vendor Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingVendor ? 'Edit Vendor' : 'Add New Vendor'}
              </h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Vendor name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-input"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="vendor@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Company name"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 234 567 8900"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Categories</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.categories}
                    onChange={(e) => setFormData({ ...formData, categories: e.target.value })}
                    placeholder="IT, Hardware, Software (comma separated)"
                  />
                  <small className="text-muted">Separate multiple categories with commas</small>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button"
                  className="btn btn-secondary" 
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : (editingVendor ? 'Update' : 'Add Vendor')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        
        .search-bar {
          max-width: 400px;
        }
        
        .category-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
        }
        
        .category-tag {
          background: var(--bg-secondary);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        
        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }
        
        small {
          display: block;
          margin-top: 0.25rem;
          font-size: 0.75rem;
        }
      `}</style>
    </div>
  );
}

export default VendorList;

