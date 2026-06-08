/**
 * ============================================
 * USER CONTROLLER - userController.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Handles administrative user management tasks.
 * Strictly reserved for Super Admin role.
 * 
 * FUNCTIONS:
 * 1. getAllUsers - View all system users (Super Admin)
 * 2. deleteUser - Remove or deactivate accounts (Super Admin)
 */

const User = require('../models/User');

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Private (Super Admin)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user
 * @route   DELETE /api/users/:id
 * @access  Private (Super Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent Super Admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Super Admin cannot delete their own account' });
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

const fs = require('fs');
const path = require('path');

/**
 * @desc    Get current user profile
 * @route   GET /api/users/profile
 * @access  Private (All Roles)
 */
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          profilePic: user.profilePic,
        },
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private (All Roles)
 */
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      // Update fields
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;

      // Handle profilePic update (Cloudinary handles storage)
      if (req.file) {
        user.profilePic = req.file.path; // req.file.path is the Cloudinary URL
      }

      const updatedUser = await user.save();

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          role: updatedUser.role,
          profilePic: updatedUser.profilePic,
        },
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create Admin account
 * @route   POST /api/users/create-admin
 * @access  Private (Super Admin)
 */
const createAdminAccount = async (req, res, next) => {
  try {
    const { name, email, password, phone, address } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password, // Hashed by User model pre-save hook
      phone,
      role: 'admin',
      address: address || {},
    });

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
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
 * @desc    Create Technician account
 * @route   POST /api/users/create-technician
 * @access  Private (Super Admin)
 */
const createTechnicianAccount = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, specialization } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'technician',
      address: address || {},
      specialization: specialization || 'General',
    });

    res.status(201).json({
      success: true,
      message: 'Technician account created successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialization: user.specialization,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  getUserProfile,
  updateUserProfile,
  createAdminAccount,
  createTechnicianAccount,
};

