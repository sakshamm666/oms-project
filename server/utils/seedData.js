/**
 * ============================================
 * DATABASE SEEDER - seedData.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Populates the database with realistic sample data
 * so you can immediately test and demo the application.
 * 
 * HOW TO RUN:
 * node utils/seedData.js        → Seed data
 * node utils/seedData.js -d     → Delete all data
 * 
 * Super Admin: pr863376@gmail.com / 863376
 * Admin:       admin@powerinsights.com / admin123
 * Technician:  rahul@powerinsights.com / tech123
 * User (User): user1@gmail.com / user123
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Outage = require('../models/Outage');
const Notification = require('../models/Notification');

// Connect to DB
mongoose.connect(process.env.MONGO_URI);

// ---- Sample Users ----
const users = [
  {
    name: 'Super Admin',
    email: 'pr863376@gmail.com',
    password: '863376',
    phone: '7089728573',
    role: 'superadmin',
    address: { street: 'Main Control Center', area: 'Vijay Nagar', city: 'Indore', pincode: '452010' },
  },
  {
    name: 'Admin PowerInsights',
    email: 'admin@powerinsights.com',
    password: 'admin123',
    phone: '9876543210',
    role: 'admin',
    address: { street: 'HQ Building', area: 'AB Road', city: 'Indore', pincode: '452001' },
  },
  {
    name: 'Rahul Verma',
    email: 'rahul@powerinsights.com',
    password: 'tech123',
    phone: '9876543211',
    role: 'technician',
    specialization: 'Transformer',
    isAvailable: true,
    currentLocation: { lat: 22.7196, lng: 75.8577 },
    address: { street: '15 MG Road', area: 'Vijay Nagar', city: 'Indore', pincode: '452010' },
  },
  {
    name: 'Priya Sharma',
    email: 'priya@powerinsights.com',
    password: 'tech123',
    phone: '9876543212',
    role: 'technician',
    specialization: 'Cable',
    isAvailable: true,
    currentLocation: { lat: 22.7530, lng: 75.8937 },
    address: { street: '22 Ring Road', area: 'Palasia', city: 'Indore', pincode: '452018' },
  },
  {
    name: 'Amit Kumar',
    email: 'amit@powerinsights.com',
    password: 'tech123',
    phone: '9876543213',
    role: 'technician',
    specialization: 'General',
    isAvailable: false,
    currentLocation: { lat: 22.6900, lng: 75.8600 },
    address: { street: '8 Shalimar Garden', area: 'Bhawarkuan', city: 'Indore', pincode: '452020' },
  },
  {
    name: 'Sanjay Patel',
    email: 'user1@gmail.com',
    password: 'user123',
    phone: '9876543214',
    role: 'user',
    address: { street: '45 Lakeview', area: 'Vijay Nagar', city: 'Indore', pincode: '452010' },
  },
  {
    name: 'Neha Singh',
    email: 'user2@gmail.com',
    password: 'user123',
    phone: '9876543215',
    role: 'user',
    address: { street: '12 Sapna Sangeeta', area: 'Sapna Sangeeta', city: 'Indore', pincode: '452001' },
  },
  {
    name: 'Vikram Joshi',
    email: 'user3@gmail.com',
    password: 'user123',
    phone: '9876543216',
    role: 'user',
    address: { street: '78 New Palasia', area: 'Palasia', city: 'Indore', pincode: '452018' },
  },
];

// Seed function
const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Complaint.deleteMany();
    await Outage.deleteMany();
    await Notification.deleteMany();

    console.log('🗑️  Existing data cleared');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`👤 ${createdUsers.length} users created`);

    const admin = createdUsers.find((u) => u.role === 'admin');
    const technicians = createdUsers.filter((u) => u.role === 'technician');
    const userClients = createdUsers.filter((u) => u.role === 'user');

    // Create sample outages sequentially to avoid duplicate ID generation in pre-save hooks
    const outageData = [
      {
        type: 'Unplanned',
        cause: 'Transformer Failure',
        severity: 'Critical',
        status: 'Active',
        affectedArea: {
          name: 'Vijay Nagar, Indore',
          coordinates: { lat: 22.7468, lng: 75.8942 },
          radius: 3,
        },
        estimatedCustomersAffected: 500,
        estimatedRestorationTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
        description: 'Major transformer failure affecting Vijay Nagar area',
        createdBy: admin._id,
      },
      {
        type: 'Planned',
        cause: 'Scheduled Maintenance',
        severity: 'Minor',
        status: 'Active',
        affectedArea: {
          name: 'Palasia, Indore',
          coordinates: { lat: 22.7230, lng: 75.8779 },
          radius: 1.5,
        },
        estimatedCustomersAffected: 200,
        estimatedRestorationTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
        description: 'Scheduled cable maintenance in Palasia area',
        createdBy: admin._id,
      },
      {
        type: 'Emergency',
        cause: 'Storm Damage',
        severity: 'Major',
        status: 'Under Repair',
        affectedArea: {
          name: 'Bhawarkuan, Indore',
          coordinates: { lat: 22.6950, lng: 75.8630 },
          radius: 2,
        },
        estimatedCustomersAffected: 350,
        estimatedRestorationTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
        description: 'Storm damage to overhead power lines near Bhawarkuan',
        assignedTeam: [technicians[2]._id],
        createdBy: admin._id,
      },
    ];

    const outages = [];
    for (const data of outageData) {
      const outage = await Outage.create(data);
      outages.push(outage);
    }
    console.log(`⚡ ${outages.length} outages created`);

    // Create sample complaints sequentially
    const complaintData = [
      {
        user: userClients[0]._id,
        title: 'No electricity since morning',
        description: 'Power has been out since 6 AM. No prior notice of maintenance.',
        category: 'Power Outage',
        priority: 'High',
        status: 'Assigned',
        location: {
          address: '45 Lakeview, Vijay Nagar',
          area: 'Vijay Nagar',
          city: 'Indore',
          coordinates: { lat: 22.7468, lng: 75.8942 },
        },
        assignedTo: technicians[0]._id,
        outage: outages[0]._id,
      },
      {
        user: userClients[1]._id,
        title: 'Voltage fluctuation damaging appliances',
        description: 'Severe voltage fluctuation since 2 days. My fridge and AC are making noise.',
        category: 'Voltage Fluctuation',
        priority: 'Medium',
        status: 'Pending',
        location: {
          address: '12 Sapna Sangeeta',
          area: 'Sapna Sangeeta',
          city: 'Indore',
          coordinates: { lat: 22.7196, lng: 75.8577 },
        },
      },
      {
        user: userClients[2]._id,
        title: 'Transformer making loud noise',
        description: 'The transformer near our colony is making a very loud buzzing noise and sparking.',
        category: 'Transformer Issue',
        priority: 'Critical',
        status: 'In Progress',
        location: {
          address: '78 New Palasia',
          area: 'Palasia',
          city: 'Indore',
          coordinates: { lat: 22.7230, lng: 75.8779 },
        },
        assignedTo: technicians[1]._id,
      },
      {
        user: userClients[0]._id,
        title: 'Street light not working',
        description: 'The street light outside house #45 has not been working for a week.',
        category: 'Street Light',
        priority: 'Low',
        status: 'Resolved',
        location: {
          address: '45 Lakeview, Vijay Nagar',
          area: 'Vijay Nagar',
          city: 'Indore',
          coordinates: { lat: 22.7480, lng: 75.8950 },
        },
        assignedTo: technicians[0]._id,
        resolution: {
          description: 'Replaced faulty bulb and sensor',
          resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          resolvedBy: technicians[0]._id,
        },
        feedback: {
          rating: 4,
          comment: 'Good service, resolved quickly!',
        },
      },
      {
        user: userClients[1]._id,
        title: 'Meter showing wrong readings',
        description: 'My electricity meter is showing readings that are way too high. Bill is double what it should be.',
        category: 'Meter Problem',
        priority: 'Medium',
        status: 'Acknowledged',
        location: {
          address: '12 Sapna Sangeeta',
          area: 'Sapna Sangeeta',
          city: 'Indore',
          coordinates: { lat: 22.7210, lng: 75.8590 },
        },
      },
    ];

    const complaints = [];
    for (const data of complaintData) {
      const complaint = await Complaint.create(data);
      complaints.push(complaint);
    }
    console.log(`📋 ${complaints.length} complaints created`);

    // Update outage with related complaints
    await Outage.findByIdAndUpdate(outages[0]._id, {
      $push: { relatedComplaints: complaints[0]._id },
    });

    // Update technician task counts
    await User.findByIdAndUpdate(technicians[0]._id, { activeTaskCount: 1 });
    await User.findByIdAndUpdate(technicians[1]._id, { activeTaskCount: 1 });

    console.log('');
    console.log('✅ Database seeded successfully!');
    console.log('');
    console.log('📧 Login Credentials:');
    console.log('─────────────────────────────────');
    console.log('Super Admin: pr863376@gmail.com / 863376');
    console.log('Admin:       admin@powerinsights.com / admin123');
    console.log('Technician:  rahul@powerinsights.com / tech123');
    console.log('User:        user1@gmail.com / user123');
    console.log('─────────────────────────────────');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed Error:', error);
    process.exit(1);
  }
};

// Delete function
const deleteData = async () => {
  try {
    await User.deleteMany();
    await Complaint.deleteMany();
    await Outage.deleteMany();
    await Notification.deleteMany();
    console.log('🗑️  All data deleted');
    process.exit(0);
  } catch (error) {
    console.error('❌ Delete Error:', error);
    process.exit(1);
  }
};

// Check command line args
if (process.argv[2] === '-d') {
  deleteData();
} else {
  seedData();
}
