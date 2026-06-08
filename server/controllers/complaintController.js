/**
 * ============================================
 * COMPLAINT CONTROLLER - complaintController.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Handles all complaint-related business logic.
 * Users create complaints, admins manage them,
 * technicians update status.
 */

const Complaint = require('../models/Complaint');
const User = require('../models/User');
const sendNotification = require('../utils/sendNotification');
const { emitToAll } = require('../config/socket');

/**
 * @desc    Create a new complaint
 * @route   POST /api/complaints
 * @access  User
 */
const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, location, priority } = req.body;

    const complaint = await Complaint.create({
      user: req.user._id,
      title,
      description,
      category,
      location,
      priority: priority || 'Medium',
    });

    // Populate user info before sending response
    await complaint.populate('user', 'name email phone');

    // Notify all admins about new complaint
    const admins = await User.find({ role: { $in: ['admin', 'superadmin'] } });
    for (const admin of admins) {
      await sendNotification({
        recipient: admin._id,
        type: 'system',
        title: 'New Complaint Received',
        message: `${req.user.name} reported: "${title}" in ${location?.area || 'Unknown Area'}`,
        relatedComplaint: complaint._id,
      });
    }

    // Broadcast new complaint event for real-time dashboard updates
    emitToAll('new_complaint', complaint);

    res.status(201).json(complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get complaints for logged-in user
 * @route   GET /api/complaints/my
 * @access  User
 */
const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .populate('assignedTo', 'name phone')
      .sort({ createdAt: -1 }); // Newest first

    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all complaints (with filters)
 * @route   GET /api/complaints
 * @access  Admin
 */
const getAllComplaints = async (req, res, next) => {
  try {
    // Build filter query from URL params
    const filter = {};

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.area) filter['location.area'] = new RegExp(req.query.area, 'i');

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const complaints = await Complaint.find(filter)
      .populate('user', 'name email phone address')
      .populate('assignedTo', 'name phone specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Complaint.countDocuments(filter);

    res.json({
      complaints,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalComplaints: total,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single complaint by ID
 * @route   GET /api/complaints/:id
 * @access  Authenticated
 */
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'name email phone address')
      .populate('assignedTo', 'name phone specialization')
      .populate('outage')
      .populate('statusHistory.changedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Users can only see their own complaints
    if (
      req.user.role === 'user' &&
      complaint.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to view this complaint' });
    }

    res.json(complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign technician to complaint
 * @route   PUT /api/complaints/:id/assign
 * @access  Admin
 */
const assignTechnician = async (req, res, next) => {
  try {
    const { technicianId } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Verify technician exists and is available
    const technician = await User.findById(technicianId);
    if (!technician || technician.role !== 'technician') {
      return res.status(400).json({ message: 'Invalid technician' });
    }

    // Update complaint
    complaint.assignedTo = technicianId;
    complaint.status = 'Assigned';
    complaint.statusHistory.push({
      status: 'Assigned',
      changedBy: req.user._id,
      timestamp: new Date(),
      notes: `Assigned to ${technician.name}`,
    });

    await complaint.save();

    // Update technician's task count
    technician.activeTaskCount += 1;
    await technician.save();

    // Notify the technician
    await sendNotification({
      recipient: technicianId,
      type: 'assignment',
      title: 'New Task Assigned',
      message: `You have been assigned: "${complaint.title}" at ${complaint.location?.area}`,
      relatedComplaint: complaint._id,
    });

    // Notify the customer
    await sendNotification({
      recipient: complaint.user,
      type: 'status_update',
      title: 'Technician Assigned',
      message: `A technician (${technician.name}) has been assigned to your complaint #${complaint.complaintNumber}`,
      relatedComplaint: complaint._id,
    });

    await complaint.populate('assignedTo', 'name phone specialization');

    res.json(complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update complaint status
 * @route   PUT /api/complaints/:id/status
 * @access  Technician / Admin
 */
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, notes, resolution } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Technicians can only update their own assigned complaints
    if (
      req.user.role === 'technician' &&
      complaint.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'This complaint is not assigned to you' });
    }

    // Update status
    complaint.status = status;
    complaint.statusHistory.push({
      status,
      changedBy: req.user._id,
      timestamp: new Date(),
      notes: notes || `Status changed to ${status}`,
    });

    // If resolved, add resolution details
    if (status === 'Resolved') {
      complaint.resolution = {
        description: resolution || 'Issue has been resolved',
        resolvedAt: new Date(),
        resolvedBy: req.user._id,
      };

      // Decrease technician's task count
      if (complaint.assignedTo) {
        await User.findByIdAndUpdate(complaint.assignedTo, {
          $inc: { activeTaskCount: -1 },
        });
      }
    }

    await complaint.save();

    // Notify the customer about status change
    await sendNotification({
      recipient: complaint.user,
      type: status === 'Resolved' ? 'resolution' : 'status_update',
      title: status === 'Resolved' ? '🎉 Issue Resolved!' : 'Complaint Status Updated',
      message:
        status === 'Resolved'
          ? `Your complaint #${complaint.complaintNumber} has been resolved! Please rate the service.`
          : `Your complaint #${complaint.complaintNumber} status is now: ${status}`,
      relatedComplaint: complaint._id,
    });

    res.json(complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit feedback for a resolved complaint
 * @route   POST /api/complaints/:id/feedback
 * @access  User
 */
const submitFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Only the complaint owner can give feedback
    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    complaint.feedback = {
      rating: parseInt(rating),
      comment: comment || '',
    };
    complaint.status = 'Closed';
    complaint.statusHistory.push({
      status: 'Closed',
      changedBy: req.user._id,
      timestamp: new Date(),
      notes: `Customer rated ${rating}/5 stars`,
    });

    await complaint.save();

    res.json({ message: 'Feedback submitted. Thank you!', complaint });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  assignTechnician,
  updateComplaintStatus,
  submitFeedback,
};
