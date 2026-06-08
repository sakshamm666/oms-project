/**
 * ============================================
 * AUTH CONTROLLER - authController.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Contains all authentication business logic.
 * Separating controllers from routes is a best practice
 * for clean, maintainable code.
 * 
 * FUNCTIONS:
 * 1. registerUser - Create new user account (Public)
 * 2. loginUser - Authenticate and get JWT token
 * 3. createAdminAccount - Super Admin creates Admin/Technician (Private)
 * 4. getUserProfile - Get logged-in user's profile
 * 5. updateUserProfile - Update profile info
 */

const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const logActivity = require('../utils/logActivity');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

/**
 * @desc    Request OTP (One-Time Password) for login
 * @route   POST /api/auth/otp
 * @access  Public
 */
const getOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Please provide an email' });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    // Generate 6-digit pin
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Hash OTP and set expiry (10 minutes)
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    user.otpCode = hashedOtp;
    user.otpExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    // Send email
    try {
      await sendEmail({
        email: user.email,
        subject: '🔒 Your Verification Code - PowerInsights OMS',
        message: `Your 6-digit verification code is: ${otp}. It will expire in 10 minutes.`,
      });

      res.status(200).json({ 
        success: true, 
        message: 'Verification code sent to your email'
      });
    } catch (err) {
      user.otpCode = undefined;
      user.otpExpire = undefined;
      await user.save();
      return res.status(500).json({ message: 'Email could not be sent' });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify OTP and Log In
 * @route   POST /api/auth/verify
 * @access  Public
 */
const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Please provide email and verification code' });
    }

    // Hash the provided OTP to compare
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    const user = await User.findOne({
      email,
      otpCode: hashedOtp,
      otpExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired verification code' });
    }

    // Clear OTP fields
    user.otpCode = undefined;
    user.otpExpire = undefined;
    await user.save();

    // ✅ Logged in successfully
    await logActivity({
      user: user._id,
      action: 'LOGIN',
      targetType: 'User',
      targetId: user._id,
      details: 'User logged in via OTP'
    }, req);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address,
      profilePic: user.profilePic,
      specialization: user.specialization,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, address, specialization } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Public registration strictly forced to 'user' role
    // Admin/Technician accounts should be created by Super Admin
    const userRole = 'user';

    // Get profilePic path if file was uploaded
    const profilePic = req.file ? req.file.path : '';

    // Create user (password gets hashed in pre-save middleware)
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: userRole,
      profilePic,
      address: address || {},
      specialization: userRole === 'technician' ? specialization : '',
    });

    // Respond with user data + JWT token
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profilePic: user.profilePic,
      address: user.address,
      token: generateToken(user._id), // JWT token for authentication
    });
  } catch (error) {
    next(error); // Pass to error handler
  }
};

/**
 * @desc    Authenticate user & get token (Login)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user by email
    // .select('+password') because we set select: false in schema
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare passwords using our model method
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // ✅ Authentication successful — send user data + token
    await logActivity({
      user: user._id,
      action: 'LOGIN',
      targetType: 'User',
      targetId: user._id,
      details: 'User logged in via Password'
    }, req);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address,
      profilePic: user.profilePic,
      specialization: user.specialization,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create Admin or Technician account
 * @route   POST /api/auth/admin
 * @access  Private (Super Admin)
 */
const createAdminAccount = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, address, specialization } = req.body;

    // Only allow creating 'admin' or 'technician' roles
    if (!['admin', 'technician'].includes(role)) {
      return res.status(400).json({ message: 'Can only create Admin or Technician accounts' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role,
      address: address || {},
      specialization: role === 'technician' ? specialization : '',
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/profile
 * @access  Private (requires JWT)
 */
const getUserProfile = async (req, res, next) => {
  try {
    // req.user is set by authMiddleware
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address,
      specialization: user.specialization,
      isAvailable: user.isAvailable,
      profilePic: user.profilePic,
      createdAt: user.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Security check: If changing password, require current password
    if (req.body.newPassword) {
      if (!req.body.currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new one' });
      }
      
      const userWithPass = await User.findById(req.user._id).select('+password');
      const isMatch = await userWithPass.matchPassword(req.body.currentPassword);
      
      if (!isMatch) {
         return res.status(401).json({ message: 'Current password is incorrect' });
      }
      
      user.password = req.body.newPassword;
      await logActivity({
        user: user._id,
        action: 'PASSWORD_CHANGE',
        targetType: 'User',
        targetId: user._id,
        details: 'User changed their password'
      }, req);
    }

    const updatedUser = await user.save();
    
    await logActivity({
      user: user._id,
      action: 'PROFILE_UPDATE',
      targetType: 'User',
      targetId: user._id,
      details: 'User updated profile details'
    }, req);

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      address: updatedUser.address,
      profilePic: updatedUser.profilePic,
      token: generateToken(updatedUser._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Forgot Password - Send OTP
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'No user found with this email' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    
    user.otpCode = hashedOtp;
    user.otpExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    try {
      await sendEmail({
        email: user.email,
        subject: '🔐 Reset Your Password - PowerInsights OMS',
        message: `Your verification code for password reset is: ${otp}. It will expire in 10 minutes.`,
      });

      res.status(200).json({ success: true, message: 'Password reset code sent to email' });
    } catch (err) {
      user.otpCode = undefined;
      user.otpExpire = undefined;
      await user.save();
      return res.status(500).json({ message: 'Email could not be sent' });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset Password using OTP
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Please provide email, OTP, and new password' });
    }

    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    const user = await User.findOne({
      email,
      otpCode: hashedOtp,
      otpExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired reset code' });
    }

    user.password = newPassword;
    user.otpCode = undefined;
    user.otpExpire = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Password has been reset successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  loginPassword: loginUser, // Alias for clear routing
  getOTP,
  verifyOTP,
  createAdminAccount,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
};
