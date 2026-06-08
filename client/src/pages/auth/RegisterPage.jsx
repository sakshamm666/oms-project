import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/auth.css';
import loginHero from '../../assets/login_hero.png';
import { toast } from 'react-hot-toast';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'user',
    area: '',
    city: 'Indore',
  });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size should be less than 2MB');
        return;
      }
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Create FormData for multipart upload
      const data = new FormData();
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('password', formData.password);
      data.append('phone', formData.phone);
      data.append('area', formData.area);
      data.append('city', formData.city);
      
      if (avatar) {
        data.append('avatar', avatar);
      }

      const userData = await register(data);
      
      toast.success('Account created successfully!');
      
      const routes = {
        admin: '/admin',
        technician: '/technician',
        user: '/dashboard',
      };
      navigate(routes[userData.role] || '/dashboard');
    } catch (err) {
      setError(err);
    }
  };

  return (
    <div className="auth-split-layout">
      {/* Left Side: Form */}
      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-logo">
            <h1>Create Account</h1>
            <p>Join PowerInsights OMS</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit} encType="multipart/form-data">
            {/* Avatar Upload Section */}
            <div className="avatar-upload-container">
              <div className="avatar-preview-wrapper">
                {preview ? (
                  <img src={preview} alt="Profile Preview" className="avatar-preview" />
                ) : (
                  <div className="avatar-placeholder">
                    <span>{formData.name ? formData.name.charAt(0).toUpperCase() : '?'}</span>
                  </div>
                )}
                <label htmlFor="avatar-input" className="avatar-upload-badge" title="Upload Photo">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                </label>
              </div>
              <input 
                id="avatar-input" 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="hidden-file-input"
              />
              <p className="avatar-hint">Optional: Upload a profile picture</p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <input 
                id="name" 
                name="name" 
                type="text" 
                className="form-input" 
                placeholder="Enter your full name" 
                value={formData.name} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="input-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">Email</label>
                <input 
                   id="reg-email" 
                   name="email" 
                   type="email" 
                   className="form-input" 
                   placeholder="Email" 
                   value={formData.email} 
                   onChange={handleChange} 
                   required 
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="phone">Phone</label>
                <input 
                  id="phone" 
                  name="phone" 
                  type="text" 
                  className="form-input" 
                  placeholder="10-digit number" 
                  value={formData.phone} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input 
                id="reg-password" 
                name="password" 
                type="password" 
                className="form-input" 
                placeholder="Minimum 6 characters" 
                value={formData.password} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="input-row">
              <div className="form-group">
                <label className="form-label" htmlFor="area">Area</label>
                <input 
                  id="area" 
                  name="area" 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Vijay Nagar" 
                  value={formData.area} 
                  onChange={handleChange} 
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="city">City</label>
                <input 
                  id="city" 
                  name="city" 
                  type="text" 
                  className="form-input" 
                  value={formData.city} 
                  onChange={handleChange} 
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: '10px' }}
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account?{' '}
            <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>

      {/* Right Side: Hero Image */}
      <div className="auth-hero-side">
        <div className="auth-hero-overlay"></div>
        <img 
          src={loginHero} 
          alt="Modern Grid Architecture" 
        />
      </div>
    </div>
  );
};

export default RegisterPage;
