require('dotenv').config();
const nodemailer = require('nodemailer');

/**
 * SMTP DIAGNOSTIC SCRIPT
 * Run this to find out exactly why your email is failing.
 * Command: node debug_email.js
 */

async function testEmail() {
  console.log('--- 🛡️ SMTP DIAGNOSTIC START ---');
  console.log(`Host: ${process.env.EMAIL_HOST}`);
  console.log(`Port: ${process.env.EMAIL_PORT}`);
  console.log(`User: ${process.env.EMAIL_USER}`);
  console.log(`Pass: ${process.env.EMAIL_PASS ? '********' : 'MISSING'}`);

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  console.log('📡 Testing connection to SMTP server...');
  
  try {
    // 1. Verify connection
    await transporter.verify();
    console.log('✅ Connection verified! SMTP server is reachable and credentials work.');

    // 2. Try sending a test mail
    console.log('📧 Sending test email to your account...');
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: '🛠️ SMTP Test - PowerInsights OMS',
      text: 'If you are reading this, your SMTP configuration is working perfectly!',
    });

    console.log('✅ Test email sent successfully!');
    console.log(`Message ID: ${info.messageId}`);
    console.log('--- 🛡️ DIAGNOSTIC COMPLETE ---');
  } catch (error) {
    console.log('❌ SMTP ERROR DETECTED:');
    console.log('------------------------');
    console.log(`Error Code: ${error.code}`);
    console.log(`Command: ${error.command}`);
    console.log(`Response: ${error.response}`);
    console.log(`Message: ${error.message}`);
    console.log('------------------------');
    
    if (error.code === 'EAUTH') {
      console.log('💡 TIP: Your SMTP Key or Username is likely incorrect.');
    } else if (error.response && error.response.includes('sender')) {
      console.log('💡 TIP: You must verify your email as a "Sender" in the Brevo dashboard.');
    } else if (error.code === 'ESOCKET') {
        console.log('💡 TIP: Port 587 might be blocked by your network/firewall.');
    }
  }
}

testEmail();
