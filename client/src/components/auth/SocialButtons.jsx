import { FcGoogle } from 'react-icons/fc';
import { FaGithub, FaMicrosoft } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const SocialButtons = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSocialLogin = async (platform) => {
    const toastId = toast.loading(`Connecting to ${platform}...`);
    
    // Simulate network delay for OAuth flow
    setTimeout(async () => {
      try {
        // For Demo purposes, we use a test account to simulate 'Instant Access'
        // In a real app, this would redirect to OAuth provider and then back to our API
        const testEmail = 'user1@gmail.com';
        const testPassword = 'user123';
        
        const res = await api.post('/auth/login-password', { 
           email: testEmail, 
           password: testPassword 
        });
        
        const { token, ...userData } = res.data;
        await login(userData, token);
        
        toast.success(`Welcome! Logged in via ${platform}`, { id: toastId });
        navigate('/dashboard');
      } catch (error) {
        toast.error(`Failed to connect with ${platform}`, { id: toastId });
      }
    }, 1500);
  };

  return (
    <div className="social-login-container">
      <button 
        className="social-btn google" 
        onClick={() => handleSocialLogin('Google')}
      >
        <FcGoogle className="social-icon" />
        <span>Continue with Google</span>
      </button>
      
      <button 
        className="social-btn github" 
        onClick={() => handleSocialLogin('GitHub')}
      >
        <FaGithub className="social-icon" />
        <span>Continue with GitHub</span>
      </button>

      <button 
        className="social-btn microsoft" 
        onClick={() => handleSocialLogin('Microsoft')}
      >
        <FaMicrosoft className="social-icon" />
        <span>Continue with Microsoft</span>
      </button>
    </div>
  );
};

export default SocialButtons;
