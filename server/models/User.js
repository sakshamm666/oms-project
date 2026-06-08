/**
 * ============================================
 * USER MODEL - User.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Defines the structure for ALL users in the system.
 * One model handles 3 roles: customer, admin, technician.
 * 
 * WHAT IT DOES:
 * 1. Defines user schema with validation
 * 2. Hashes password before saving (security!)
 * 3. Provides method to compare passwords during login
 * 4. Handles 4 roles: user, technician, admin, superadmin
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // ---- Common Fields (All Roles) ----
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // No duplicate emails
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password in queries by default
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[0-9\s\-+]{10,15}$/, 'Please enter a valid phone number'],
    },
    role: {
      type: String,
      enum: ['user', 'technician', 'admin', 'superadmin'],
      default: 'user',
    },
    profilePic: {
      type: String,
      default: '', // Profile picture URL
    },

    // ---- Address (All Roles) ----
    address: {
      street: { type: String, default: '' },
      area: { type: String, default: '' },
      city: { type: String, default: 'Indore' },
      pincode: { type: String, default: '' },
    },

    // ---- Technician-Specific Fields ----
    // These only matter when role === 'technician'
    specialization: {
      type: String,
      enum: ['Transformer', 'Cable', 'General', 'Substation', 'Grid', ''],
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    currentLocation: {
      lat: { type: Number, default: 22.7196 }, // Default: Indore
      lng: { type: Number, default: 75.8577 },
    },
    activeTaskCount: {
      type: Number,
      default: 0,
    },
    // ---- Verification (New) ----
    otpCode: {
      type: String,
      default: null,
    },
    otpExpire: {
      type: Date,
      default: null,
    },
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

/**
 * PRE-SAVE MIDDLEWARE
 * Runs before every .save() call
 * Hashes the password if it was modified
 */
userSchema.pre('save', async function () {
  // Only hash if password field was modified
  // (prevents re-hashing when updating other fields)
  if (!this.isModified('password')) {
    return;
  }

  // Generate salt (randomness factor = 12)
  const salt = await bcrypt.genSalt(12);
  // Hash the password
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * INSTANCE METHOD: Compare entered password with stored hash
 * Used during login to verify credentials
 * @param {String} enteredPassword - Plain text password from login form
 * @returns {Boolean} - true if passwords match
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
