import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SocialButtons from '../../components/auth/SocialButtons';
import '../../styles/auth.css';
import loginHero from '../../assets/login_hero.png';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState(1); // 1: Credentials, 2: OTP (if chosen)
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' or 'otp'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const otpRefs = useRef([]);

  // Handle OTP Input focus
  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Move to next input
    if (value && index < 5) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1].focus();
    }
  };

  // Handle Password Login
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login-password', { email, password });
      const { token, ...userData } = res.data;
      
      await login(userData, token);
      toast.success('Welcome back!');
      
      const routes = {
        superadmin: '/admin',
        admin: '/admin',
        technician: '/technician',
        user: '/dashboard',
      };
      navigate(routes[userData.role] || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email) return setError('Please enter your email first');
    
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/otp', { email });
      if (res.data.success) {
        setStep(2);
        setTimer(60);
        toast.success('Verification code sent safely!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP & Login
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length < 6) return setError('Please enter all 6 digits');
    
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/verify', { email, otp: otpCode });
      const { token, ...userData } = res.data;
      
      // Use the AuthContext login method to save token and user
      await login(userData, token);
      
      toast.success('Welcome back!');
      
      // Redirect based on role
      const routes = {
        superadmin: '/admin',
        admin: '/admin',
        technician: '/technician',
        user: '/dashboard',
      };
      navigate(routes[userData.role] || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  // Resend Timer logic
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  return (
    <div className="auth-split-layout">
      {/* Left Side: Form */}
      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-logo">
            <h1>Welcome to PowerInsights</h1>
            <p>Login to your account</p>
          </div>

          <div className={step === 1 ? '' : 'hidden'}>
            <div className="auth-methods">
              <button 
                className={`auth-method-btn ${loginMethod === 'password' ? 'active' : ''}`}
                onClick={() => { setLoginMethod('password'); setError(''); }}
              >
                Login with Password
              </button>
              <button 
                className={`auth-method-btn ${loginMethod === 'otp' ? 'active' : ''}`}
                onClick={() => { setLoginMethod('otp'); setError(''); }}
              >
                Login with OTP
              </button>
            </div>

            <p className="continue-via-email">Choose your preferred social account for instant access</p>
            <SocialButtons />
            
            <div className="form-divider">Or continue with email</div>

            <form className="auth-form" onSubmit={loginMethod === 'password' ? handlePasswordLogin : handleRequestOtp}>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {loginMethod === 'password' && (
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="form-label" htmlFor="password">Password</label>
                    <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--primary)', marginBottom: '8px' }}>
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    id="password"
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              )}

              {error && <div className="auth-error">{error}</div>}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading 
                  ? (loginMethod === 'password' ? 'Logging in...' : 'Sending code...') 
                  : (loginMethod === 'password' ? 'Log In' : 'Send Verification Code')}
              </button>
            </form>
          </div>

          <div className={step === 2 ? '' : 'hidden'}>
             <div className="auth-logo">
                <h1>Verify Email</h1>
                <p>Enter the 6-digit code sent to {email}</p>
             </div>

             <form className="auth-form" onSubmit={handleVerifyOtp}>
                <div className="otp-container">
                  <div className="otp-inputs">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (otpRefs.current[index] = el)}
                        type="text"
                        maxLength="1"
                        className="otp-field"
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        required
                      />
                    ))}
                  </div>
                  
                  {error && <div className="auth-error">{error}</div>}

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Verifying...' : 'Log In'}
                  </button>

                  <div className="auth-footer">
                    Didn't receive a code?{' '}
                    <button 
                       type="button" 
                       className="resend-link" 
                       onClick={handleRequestOtp} 
                       disabled={timer > 0 || loading}
                    >
                      {timer > 0 ? `Resend in ${timer}s` : 'Resend Code'}
                    </button>
                  </div>
                  
                  <button 
                    type="button" 
                    className="resend-link" 
                    style={{ marginTop: '10px' }}
                    onClick={() => setStep(1)}
                  >
                    Back to email
                  </button>
                </div>
             </form>
          </div>

          <div className="auth-footer">
             Don't have an account?{' '}
             <Link to="/register">Sign up</Link>
             <br />
             <p style={{ marginTop: '20px', fontSize: '0.75rem', opacity: 0.6 }}>
                By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
             </p>
          </div>
        </div>
      </div>

      {/* Right Side: Hero Image */}
      <div className="auth-hero-side">
        <div className="auth-hero-overlay"></div>
        <img 
          src={loginHero} 
          alt="Modern Power Grid Control" 
        />
      </div>
    </div>
  );
};

export default LoginPage;
