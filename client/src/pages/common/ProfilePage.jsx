import { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import { toast } from 'react-hot-toast';
import { 
  HiOutlineUser, HiOutlineEnvelope, HiOutlinePhone, 
  HiOutlineShieldCheck, HiOutlineCamera, HiOutlinePencilSquare,
  HiOutlineCheck, HiOutlineXMark
} from 'react-icons/hi2';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form states
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState(null);
  
  // Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size should be less than 2MB');
        return;
      }
      setProfilePic(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      if (profilePic) {
        formData.append('avatar', profilePic); // Keep 'avatar' as key for multer single('avatar')
      }
      
      // If password change is requested
      if (showPasswordForm && newPassword) {
        if (newPassword !== confirmPassword) {
          toast.error('New passwords do not match');
          setLoading(false);
          return;
        }
        formData.append('currentPassword', currentPassword);
        formData.append('newPassword', newPassword);
      }

      const response = await userService.updateProfile(formData);
      
      if (response.success) {
        // Sync context and local storage
        updateUser(response.data);
        toast.success('Profile updated successfully!');
        setIsEditing(false);
        setShowPasswordForm(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setProfilePic(null);
        setPreview(null);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setProfilePic(null);
    setPreview(null);
    setIsEditing(false);
    setShowPasswordForm(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const getInitials = (n) => {
    return n?.split(' ').map(i => i[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  // Default avatar fallback
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random&color=fff&size=200`;

  return (
    <div className="dashboard-page profile-page">
      <div className="profile-container">
        {/* Profile Header Card */}
        <div className="profile-header-card glass">
          <div className="profile-cover"></div>
          <div className="profile-main-info">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar-large">
                {preview ? (
                  <img src={preview} alt="Preview" />
                ) : user?.profilePic ? (
                  <img src={user.profilePic} alt={user.name} />
                ) : (
                  <img src={defaultAvatar} alt={user?.name} />
                )}
                
                {isEditing && (
                  <button 
                    className="avatar-edit-overlay"
                    onClick={() => fileInputRef.current.click()}
                  >
                    <HiOutlineCamera />
                  </button>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden-file-input"
              />
            </div>


            <div className="profile-name-section">
              <h1 className="profile-display-name">{user?.name}</h1>
              <span className="profile-role-badge badge">{user?.role}</span>
            </div>

            {!isEditing && (
              <button className="btn btn-primary btn-sm edit-profile-btn" onClick={() => setIsEditing(true)}>
                <HiOutlinePencilSquare /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Profile Details Grid */}
        <div className="profile-details-grid">
          {/* Account Information */}
          <div className="profile-card glass">
            <div className="profile-card-header">
              <HiOutlineUser className="card-icon" />
              <h3>Account Details</h3>
            </div>
            
            <div className="profile-fields">
              <div className="profile-field">
                <label>Full Name</label>
                {isEditing ? (
                  <input 
                    type="text" 
                    className="form-input" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                  />
                ) : (
                  <p>{user?.name}</p>
                )}
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <div className="field-value-wrapper">
                  <HiOutlineEnvelope className="field-icon" />
                  <p>{user?.email}</p>
                </div>
                <span className="field-hint">Email cannot be changed</span>
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <div className="field-value-wrapper">
                  <HiOutlinePhone className="field-icon" />
                  {isEditing ? (
                    <input 
                      type="text" 
                      className="form-input" 
                      value={phone} 
                      onChange={(e) => setPhone(e.target.value)} 
                    />
                  ) : (
                    <p>{user?.phone || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Security & System Info */}
          <div className="profile-card glass">
            <div className="profile-card-header">
              <HiOutlineShieldCheck className="card-icon" />
              <h3>System Security</h3>
            </div>
            
            <div className="profile-fields">
              <div className="profile-field">
                <label>Account Role</label>
                <p className="capitalize">{user?.role}</p>
              </div>
              
              <div className="profile-field">
                <label>Status</label>
                <span className="badge badge-success">Verified Account</span>
              </div>

              <div className="profile-field">
                <label>Member Since</label>
                <p>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
              </div>

              {isEditing && (
                <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  <button 
                    type="button" 
                    className="btn btn-secondary btn-sm"
                    style={{ background: showPasswordForm ? 'var(--bg-secondary)' : 'transparent' }}
                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                  >
                    {showPasswordForm ? 'Cancel Password Change' : 'Change Password'}
                  </button>
                  
                  {showPasswordForm && (
                    <div className="password-change-fields slide-down" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">Current Password</label>
                        <input 
                          type="password" 
                          className="form-input" 
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Required to set new password"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">New Password</label>
                        <input 
                          type="password" 
                          className="form-input" 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="At least 6 characters"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Confirm New Password</label>
                        <input 
                          type="password" 
                          className="form-input" 
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Bar (when editing) */}
        {isEditing && (
          <div className="profile-actions-bar glass slide-up">
            <p>You have unsaved changes</p>
            <div className="btn-group">
              <button className="btn btn-secondary" onClick={handleCancel} disabled={loading}>
                <HiOutlineXMark /> Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : <><HiOutlineCheck /> Save Changes</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
