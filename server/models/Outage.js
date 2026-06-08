/**
 * ============================================
 * OUTAGE MODEL - Outage.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * An "Outage" represents a large-scale power disruption
 * affecting an entire area. Multiple complaints can be
 * linked to a single outage.
 * 
 * WHAT IT DOES:
 * 1. Records outage details (type, cause, severity)
 * 2. Tracks affected area with coordinates (for map)
 * 3. Maintains timeline of status changes
 * 4. Links to assigned technician team
 * 5. Provides estimated and actual restoration times
 */

const mongoose = require('mongoose');

const outageSchema = new mongoose.Schema(
  {
    // Auto-generated outage ID
    outageId: {
      type: String,
      unique: true,
    },

    // Type of outage
    type: {
      type: String,
      required: true,
      enum: ['Planned', 'Unplanned', 'Emergency'],
      default: 'Unplanned',
    },

    // Root cause
    cause: {
      type: String,
      required: [true, 'Cause is required'],
      enum: [
        'Transformer Failure',
        'Storm Damage',
        'Cable Fault',
        'Scheduled Maintenance',
        'Overload',
        'Equipment Malfunction',
        'Natural Disaster',
        'Other',
      ],
    },

    // How bad is it?
    severity: {
      type: String,
      required: true,
      enum: ['Minor', 'Major', 'Critical'],
      default: 'Major',
    },

    // Current status
    status: {
      type: String,
      enum: ['Active', 'Under Repair', 'Restored'],
      default: 'Active',
    },

    // Where is the outage
    affectedArea: {
      name: {
        type: String,
        required: [true, 'Affected area name is required'],
      },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
      },
      radius: { type: Number, default: 2 }, // km
    },

    // Impact metrics
    estimatedCustomersAffected: {
      type: Number,
      default: 0,
    },

    // Time estimates
    estimatedRestorationTime: {
      type: Date,
    },
    actualRestorationTime: {
      type: Date,
    },

    // Description / notes
    description: {
      type: String,
      default: '',
    },

    // Assigned technician team
    assignedTeam: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    // Linked customer complaints
    relatedComplaints: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint',
      },
    ],

    // Status change history (timeline)
    timeline: [
      {
        status: String,
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: { type: Date, default: Date.now },
        notes: String,
      },
    ],

    // Who created this outage record
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * PRE-SAVE: Auto-generate outage ID
 * Format: OUT-YYYY-XXXX
 */
outageSchema.pre('save', async function () {
  if (this.isNew) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Outage').countDocuments();
    this.outageId = `OUT-${year}-${String(count + 1).padStart(4, '0')}`;

    // Add initial timeline entry
    this.timeline.push({
      status: 'Active',
      updatedBy: this.createdBy,
      timestamp: new Date(),
      notes: 'Outage reported',
    });
  }
});

// Indexes for faster queries
outageSchema.index({ status: 1 });
outageSchema.index({ 'affectedArea.name': 1 });
outageSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Outage', outageSchema);
