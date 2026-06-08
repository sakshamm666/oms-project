/**
 * ============================================
 * COMPLAINT MODEL - Complaint.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * When a customer reports a power outage or issue,
 * it gets stored as a Complaint document.
 * 
 * WHAT IT DOES:
 * 1. Stores complaint details (title, description, category)
 * 2. Auto-generates complaint number (CMP-2026-0001)
 * 3. Tracks status lifecycle (Pending → Resolved)
 * 4. Links to user (who complained) and technician (assigned)
 * 5. Stores location for map visualization
 * 6. Supports feedback after resolution
 */

const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    // Auto-generated complaint number
    complaintNumber: {
      type: String,
      unique: true,
    },

    // Who submitted this complaint
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // References User collection
      required: true,
    },

    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    // Type of electrical issue
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Power Outage',
        'Voltage Fluctuation',
        'Transformer Issue',
        'Cable Damage',
        'Meter Problem',
        'Street Light',
        'Other',
      ],
    },

    // Priority level (can be set by admin or auto-calculated)
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },

    // Complaint lifecycle status
    status: {
      type: String,
      enum: [
        'Pending',       // Just submitted
        'Acknowledged',  // Admin has seen it
        'Assigned',      // Technician assigned
        'In Progress',   // Technician working on it
        'Resolved',      // Fixed!
        'Closed',        // Customer confirmed / auto-closed
      ],
      default: 'Pending',
    },

    // Location where the issue occurred
    location: {
      address: { type: String, default: '' },
      area: { type: String, required: [true, 'Area is required'] },
      city: { type: String, default: 'Indore' },
      coordinates: {
        lat: { type: Number, default: 22.7196 },
        lng: { type: Number, default: 75.8577 },
      },
    },

    // Photo evidence uploaded by customer
    images: [{ type: String }],

    // Which technician is assigned
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Linked outage record (if part of a bigger outage)
    outage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Outage',
      default: null,
    },

    // Resolution details (filled when resolved)
    resolution: {
      description: { type: String, default: '' },
      resolvedAt: { type: Date },
      resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    },

    // Customer feedback after resolution
    feedback: {
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, default: '' },
    },

    // Status change history for timeline view
    statusHistory: [
      {
        status: String,
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: { type: Date, default: Date.now },
        notes: { type: String, default: '' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

/**
 * PRE-SAVE: Auto-generate complaint number
 * Format: CMP-YYYY-XXXX (e.g., CMP-2026-0001)
 */
complaintSchema.pre('save', async function () {
  if (this.isNew) {
    const year = new Date().getFullYear();
    // Count existing complaints this year
    const count = await mongoose.model('Complaint').countDocuments();
    // Pad with zeros: 1 → "0001"
    this.complaintNumber = `CMP-${year}-${String(count + 1).padStart(4, '0')}`;

    // Add initial status to history
    this.statusHistory.push({
      status: 'Pending',
      changedBy: this.user,
      timestamp: new Date(),
      notes: 'Complaint submitted',
    });
  }
});

// Index for faster queries
complaintSchema.index({ user: 1, status: 1 });
complaintSchema.index({ 'location.area': 1 });
complaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
