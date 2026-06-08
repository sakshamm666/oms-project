/**
 * ============================================
 * TECHNICIAN CONTROLLER - technicianController.js
 * ============================================
 * 
 * Handles technician-specific operations like
 * viewing assigned tasks and updating availability.
 */

const User = require('../models/User');
const Complaint = require('../models/Complaint');

/**
 * @desc    Get all technicians
 * @route   GET /api/technicians
 * @access  Admin
 */
const getAllTechnicians = async (req, res, next) => {
  try {
    const technicians = await User.find({ role: 'technician' })
      .select('-password')
      .sort({ name: 1 });

    res.json(technicians);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get available technicians
 * @route   GET /api/technicians/available
 * @access  Admin
 */
const getAvailableTechnicians = async (req, res, next) => {
  try {
    const filter = { role: 'technician', isAvailable: true };

    // Filter by specialization if provided
    if (req.query.specialization) {
      filter.specialization = req.query.specialization;
    }

    const technicians = await User.find(filter)
      .select('name phone specialization activeTaskCount currentLocation')
      .sort({ activeTaskCount: 1 }); // Least busy first

    res.json(technicians);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get tasks assigned to logged-in technician
 * @route   GET /api/technicians/my-tasks
 * @access  Technician
 */
const getMyTasks = async (req, res, next) => {
  try {
    const filter = { assignedTo: req.user._id };

    // Filter by status if provided
    if (req.query.status) {
      filter.status = req.query.status;
    } else {
      // By default, show active tasks (not Closed)
      filter.status = { $nin: ['Closed'] };
    }

    const tasks = await Complaint.find(filter)
      .populate('user', 'name phone address')
      .sort({ priority: -1, createdAt: -1 }); // Critical first, then newest

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle technician availability
 * @route   PUT /api/technicians/availability
 * @access  Technician
 */
const toggleAvailability = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    user.isAvailable = !user.isAvailable;
    await user.save();

    res.json({
      message: `Availability set to ${user.isAvailable ? 'Available' : 'Unavailable'}`,
      isAvailable: user.isAvailable,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update technician location
 * @route   PUT /api/technicians/location
 * @access  Technician
 */
const updateLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;

    await User.findByIdAndUpdate(req.user._id, {
      currentLocation: { lat, lng },
    });

    res.json({ message: 'Location updated', location: { lat, lng } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTechnicians,
  getAvailableTechnicians,
  getMyTasks,
  toggleAvailability,
  updateLocation,
};
