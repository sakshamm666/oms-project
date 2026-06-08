/**
 * ============================================
 * COMPLAINT FORM - ComplaintForm.jsx
 * ============================================
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import complaintService from '../../services/complaintService';
import toast from 'react-hot-toast';

const ComplaintForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Power Outage',
    priority: 'Medium',
    area: user?.address?.area || '',
    city: user?.address?.city || 'Indore',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await complaintService.create({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority,
        location: {
          area: formData.area,
          city: formData.city,
          coordinates: {
            lat: 22.7196 + (Math.random() - 0.5) * 0.06,
            lng: 75.8577 + (Math.random() - 0.5) * 0.06,
          },
        },
      });
      toast.success('Complaint submitted successfully! 🎉');
      navigate('/my-complaints');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Report an Issue ⚡</h1>
          <p className="page-subtitle">Tell us about your power problem</p>
        </div>
      </div>

      <div className="complaint-form-container">
        <div className="glass-card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="comp-title">Issue Title *</label>
              <input id="comp-title" name="title" type="text" className="form-input" placeholder="e.g. No electricity since morning" value={formData.title} onChange={handleChange} required maxLength={100} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="comp-desc">Description *</label>
              <textarea id="comp-desc" name="description" className="form-textarea" placeholder="Describe the issue in detail..." value={formData.description} onChange={handleChange} required maxLength={1000} />
            </div>

            <div className="input-row">
              <div className="form-group">
                <label className="form-label" htmlFor="comp-category">Category *</label>
                <select id="comp-category" name="category" className="form-select" value={formData.category} onChange={handleChange}>
                  <option value="Power Outage">Power Outage</option>
                  <option value="Voltage Fluctuation">Voltage Fluctuation</option>
                  <option value="Transformer Issue">Transformer Issue</option>
                  <option value="Cable Damage">Cable Damage</option>
                  <option value="Meter Problem">Meter Problem</option>
                  <option value="Street Light">Street Light</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="comp-priority">Priority</label>
                <select id="comp-priority" name="priority" className="form-select" value={formData.priority} onChange={handleChange}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="input-row">
              <div className="form-group">
                <label className="form-label" htmlFor="comp-area">Area *</label>
                <input id="comp-area" name="area" type="text" className="form-input" placeholder="e.g. Vijay Nagar" value={formData.area} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="comp-city">City</label>
                <input id="comp-city" name="city" type="text" className="form-input" value={formData.city} onChange={handleChange} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading} id="submit-complaint">
                {loading ? 'Submitting...' : '📋 Submit Complaint'}
              </button>
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate(-1)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ComplaintForm;
