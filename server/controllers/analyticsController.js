/**
 * ============================================
 * ANALYTICS CONTROLLER - analyticsController.js
 * ============================================
 * 
 * Provides aggregated data for the admin dashboard:
 * summary stats, trends, technician performance, etc.
 * Uses MongoDB aggregation pipeline for efficient queries.
 */

const Complaint = require('../models/Complaint');
const Outage = require('../models/Outage');
const User = require('../models/User');

/**
 * @desc    Get dashboard summary statistics
 * @route   GET /api/analytics/dashboard
 * @access  Admin / Super Admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    // Run all queries in parallel for speed
    const [
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      activeOutages,
      totalOutages,
      totalUsers,
      totalTechnicians,
      availableTechnicians,
      recentComplaints,
      recentOutages,
    ] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $in: ['Pending', 'Acknowledged'] } }),
      Complaint.countDocuments({ status: { $in: ['Resolved', 'Closed'] } }),
      Outage.countDocuments({ status: 'Active' }),
      Outage.countDocuments(),
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'technician' }),
      User.countDocuments({ role: 'technician', isAvailable: true }),
      Complaint.find().populate('user', 'name').sort({ createdAt: -1 }).limit(5),
      Outage.find().sort({ createdAt: -1 }).limit(5),
    ]);

    // Calculate in-progress complaints
    const inProgressComplaints = await Complaint.countDocuments({
      status: { $in: ['Assigned', 'In Progress'] },
    });

    res.json({
      stats: {
        totalComplaints,
        pendingComplaints,
        inProgressComplaints,
        resolvedComplaints,
        activeOutages,
        totalOutages,
        restoredOutages: totalOutages - activeOutages,
        totalUsers,
        totalTechnicians,
        availableTechnicians,
      },
      recentComplaints,
      recentOutages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get complaint trends over time (last 7 days)
 * @route   GET /api/analytics/trends
 * @access  Admin / Super Admin
 */
const getComplaintTrends = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Aggregate complaints by day
    const trends = await Complaint.aggregate([
      {
        $match: { createdAt: { $gte: startDate } },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Category breakdown
    const categoryBreakdown = await Complaint.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Priority breakdown
    const priorityBreakdown = await Complaint.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({ trends, categoryBreakdown, priorityBreakdown });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get average resolution time
 * @route   GET /api/analytics/resolution-time
 * @access  Admin / Super Admin
 */
const getResolutionTime = async (req, res, next) => {
  try {
    const resolved = await Complaint.find({
      status: { $in: ['Resolved', 'Closed'] },
      'resolution.resolvedAt': { $exists: true },
    }).select('createdAt resolution.resolvedAt');

    let totalMinutes = 0;
    let count = 0;

    resolved.forEach((complaint) => {
      if (complaint.resolution?.resolvedAt) {
        const diff = complaint.resolution.resolvedAt - complaint.createdAt;
        totalMinutes += diff / (1000 * 60); // Convert ms to minutes
        count++;
      }
    });

    const avgMinutes = count > 0 ? Math.round(totalMinutes / count) : 0;
    const avgHours = Math.round(avgMinutes / 60);

    res.json({
      averageResolutionMinutes: avgMinutes,
      averageResolutionHours: avgHours,
      totalResolved: count,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get technician performance metrics
 * @route   GET /api/analytics/technician-performance
 * @access  Admin / Super Admin
 */
const getTechnicianPerformance = async (req, res, next) => {
  try {
    const technicians = await User.find({ role: 'technician' }).select(
      'name specialization isAvailable activeTaskCount'
    );

    // Get complaint stats for each technician
    const performance = await Promise.all(
      technicians.map(async (tech) => {
        const [total, resolved, avgRating] = await Promise.all([
          Complaint.countDocuments({ assignedTo: tech._id }),
          Complaint.countDocuments({
            assignedTo: tech._id,
            status: { $in: ['Resolved', 'Closed'] },
          }),
          Complaint.aggregate([
            {
              $match: {
                assignedTo: tech._id,
                'feedback.rating': { $exists: true },
              },
            },
            {
              $group: {
                _id: null,
                avgRating: { $avg: '$feedback.rating' },
              },
            },
          ]),
        ]);

        return {
          _id: tech._id,
          name: tech.name,
          specialization: tech.specialization,
          isAvailable: tech.isAvailable,
          activeTaskCount: tech.activeTaskCount,
          totalAssigned: total,
          totalResolved: resolved,
          averageRating: avgRating.length > 0 ? avgRating[0].avgRating.toFixed(1) : 'N/A',
        };
      })
    );

    res.json(performance);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getComplaintTrends,
  getResolutionTime,
  getTechnicianPerformance,
};
