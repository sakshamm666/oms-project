/**
 * ============================================
 * OUTAGE CONTROLLER - outageController.js
 * ============================================
 * 
 * Handles outage record management.
 * Outages are large-scale events that may link to
 * multiple customer complaints.
 */

const Outage = require('../models/Outage');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const sendNotification = require('../utils/sendNotification');
const { emitToAll } = require('../config/socket');

/**
 * @desc    Create a new outage record
 * @route   POST /api/outages
 * @access  Admin / Super Admin
 */
const createOutage = async (req, res, next) => {
  try {
    const {
      type, cause, severity, affectedArea,
      estimatedCustomersAffected, estimatedRestorationTime,
      description,
    } = req.body;

    const outage = await Outage.create({
      type,
      cause,
      severity,
      affectedArea,
      estimatedCustomersAffected,
      estimatedRestorationTime,
      description,
      createdBy: req.user._id,
    });

    // Broadcast outage alert to all connected clients
    emitToAll('outage_alert', outage);

    // Notify all users (in production, you'd filter by area)
    const users = await User.find({ role: 'user' });
    for (const user of users) {
      await sendNotification({
        recipient: user._id,
        type: 'outage_alert',
        title: '⚡ Power Outage Alert',
        message: `Outage reported in ${affectedArea.name}. Cause: ${cause}. Estimated restoration: ${estimatedRestorationTime ? new Date(estimatedRestorationTime).toLocaleString() : 'TBD'}`,
        relatedOutage: outage._id,
      });
    }

    res.status(201).json(outage);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all outages (with optional filters)
 * @route   GET /api/outages
 * @access  Public (for map display)
 */
const getAllOutages = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.type) filter.type = req.query.type;
    
    // Filter by city or area name (case-insensitive regex)
    if (req.query.name) {
      filter['affectedArea.name'] = { $regex: req.query.name, $options: 'i' };
    }

    const outages = await Outage.find(filter)
      .populate('createdBy', 'name')
      .populate('assignedTeam', 'name phone specialization')
      .sort({ createdAt: -1 });

    res.json(outages);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single outage by ID
 * @route   GET /api/outages/:id
 * @access  Authenticated
 */
const getOutageById = async (req, res, next) => {
  try {
    const outage = await Outage.findById(req.params.id)
      .populate('createdBy', 'name')
      .populate('assignedTeam', 'name phone specialization')
      .populate('relatedComplaints')
      .populate('timeline.updatedBy', 'name role');

    if (!outage) {
      return res.status(404).json({ message: 'Outage not found' });
    }

    res.json(outage);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update outage details/status
 * @route   PUT /api/outages/:id
 * @access  Admin / Super Admin
 */
const updateOutage = async (req, res, next) => {
  try {
    const outage = await Outage.findById(req.params.id);
    if (!outage) {
      return res.status(404).json({ message: 'Outage not found' });
    }

    const { status, severity, estimatedRestorationTime, description, notes, assignedTeam } = req.body;

    // Update fields
    if (status) {
      outage.status = status;
      outage.timeline.push({
        status,
        updatedBy: req.user._id,
        timestamp: new Date(),
        notes: notes || `Status changed to ${status}`,
      });
    }
    if (severity) outage.severity = severity;
    if (estimatedRestorationTime) outage.estimatedRestorationTime = estimatedRestorationTime;
    if (description) outage.description = description;
    if (assignedTeam) outage.assignedTeam = assignedTeam;

    await outage.save();

    // Broadcast update
    emitToAll('outage_update', outage);

    res.json(outage);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark outage as restored
 * @route   PUT /api/outages/:id/restore
 * @access  Admin / Technician / Super Admin
 */
const restoreOutage = async (req, res, next) => {
  try {
    const outage = await Outage.findById(req.params.id);
    if (!outage) {
      return res.status(404).json({ message: 'Outage not found' });
    }

    outage.status = 'Restored';
    outage.actualRestorationTime = new Date();
    outage.timeline.push({
      status: 'Restored',
      updatedBy: req.user._id,
      timestamp: new Date(),
      notes: req.body.notes || 'Power restored successfully',
    });

    await outage.save();

    // Resolve all related complaints
    if (outage.relatedComplaints.length > 0) {
      await Complaint.updateMany(
        { _id: { $in: outage.relatedComplaints } },
        {
          status: 'Resolved',
          'resolution.description': 'Resolved via outage restoration',
          'resolution.resolvedAt': new Date(),
          'resolution.resolvedBy': req.user._id,
        }
      );
    }

    // Broadcast restoration
    emitToAll('outage_restored', outage);

    // Notify all users
    const users = await User.find({ role: 'user' });
    for (const user of users) {
      await sendNotification({
        recipient: user._id,
        type: 'resolution',
        title: '✅ Power Restored!',
        message: `Power has been restored in ${outage.affectedArea.name}. Thank you for your patience.`,
        relatedOutage: outage._id,
      });
    }

    res.json({ message: 'Outage restored successfully', outage });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOutage,
  getAllOutages,
  getOutageById,
  updateOutage,
  restoreOutage,
};
