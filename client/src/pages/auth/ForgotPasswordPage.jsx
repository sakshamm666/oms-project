import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiOutlineEnvelope, HiOutlineLockClosed, HiOutlineArrowLeft } from 'react-icons/hi2';
import '../../styles/auth.css';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const navigate = useNavigate();
  const otpRefs = useRef([]);

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtpArr = [...otp];
    newOtpArr[index] = value.slice(-1);
    setOtp(newOtpArr);
    if (value && index < 5) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1].focus();
    }
  };

  // Step 1: Request Reset OTP
  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setStep(2);
        setTimer(60);
        toast.success('Reset code sent to your email');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset code');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match');
    }
    
    const otpCode = otp.join('');
    if (otpCode.length < 6) return toast.error('Enter full 6-digit code');

    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { 
        email, 
        otp: otpCode, 
        newPassword 
      });
      if (res.data.success) {
        toast.success('Password reset successful! Please login.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  return (
    <div className="auth-split-layout">
      <div className="auth-form-side">
        <div className="auth-card">
          <Link to="/login" className="back-link">
             <HiOutlineArrowLeft /> Back to Login
          </Link>

          <div className="auth-logo">
            <h1>Reset Password</h1>
            <p>{step === 1 ? 'Enter your email to receive a reset code' : 'Enter the code and your new password'}</p>
          </div>

          {step === 1 ? (
            <form className="auth-form" onSubmit={handleRequestReset}>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email address</label>
                <div className="input-with-icon">
                  <HiOutlineEnvelope className="input-icon" />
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
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Code'}
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleResetPassword}>
              <div className="form-group">
                <label className="form-label">Verification Code</label>
                <div className="otp-inputs" style={{ justifyContent: 'center', gap: '8px', margin: '1rem 0' }}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (otpRefs.current[index] = el)}
                      type="text"
                      maxLength="1"
                      className="otp-field"
                      style={{ width: '40px', height: '50px' }}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      required
                    />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <div className="input-with-icon">
                  <HiOutlineLockClosed className="input-icon" />
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div className="input-with-icon">
                  <HiOutlineLockClosed className="input-icon" />
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>

              <div className="auth-footer">
                Didn't receive a code?{' '}
                <button 
                  type="button" 
                  className="resend-link" 
                  onClick={handleRequestReset} 
                  disabled={timer > 0 || loading}
                >
                  {timer > 0 ? `Resend in ${timer}s` : 'Resend Code'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      
      <div className="auth-hero-side reset-hero">
        <div className="auth-hero-overlay"></div>
        <div className="hero-content">
          <h2>Secure Your Account</h2>
          <p>We use encrypted OTP verification to ensure only you can reset your credentials.</p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
