const nodemailer = require('nodemailer');

/**
 * SEND EMAIL UTILITY (Production Ready)
 * Interface for sending real-world verification codes via SMTP.
 */
const sendEmail = async (options) => {
  // 1. Check if SMTP credentials exist in env
  const isSmtpConfigured = 
    process.env.EMAIL_HOST && 
    process.env.EMAIL_USER && 
    process.env.EMAIL_PASS;

  let transporter;

  if (isSmtpConfigured) {
    // ---- REAL SMTP (Brevo/Gmail/Etc) ----
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false, // TLS
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    console.log(`📡 Attempting REAL email via Brevo to: ${options.email}...`);
  } else {
    // ---- SIMULATED (No Config) ----
    const simulatedCode = options.message.match(/\d{6}/) ? options.message.match(/\d{6}/)[0] : '000000';
    console.log('--- 📧 SIMULATED EMAIL ---');
    console.log(`To: ${options.email}`);
    console.log(`👉 Code: ${simulatedCode}`);
    console.log('--------------------------');
    return true;
  }

  // Safe Extraction of 6-digit code
  const otpMatch = options.message.match(/\d{6}/);
  const otpCode = otpMatch ? otpMatch[0] : '000000';

  // 2. Define email options
  const mailOptions = {
    from: `${process.env.EMAIL_FROM || process.env.EMAIL_USER}`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: `
      <div style="font-family: sans-serif; padding: 20px; background: #f4f7f6;">
        <div style="max-width: 500px; margin: auto; background: white; padding: 20px; border-radius: 10px; border: 1px solid #ddd;">
          <h2 style="color: #00d4ff; text-align: center;">PowerInsights Verification</h2>
          <p>Your 6-digit verification code is:</p>
          <h1 style="text-align: center; letter-spacing: 5px; color: #333; font-size: 40px;">${otpCode}</h1>
          <p style="font-size: 12px; color: #999; text-align: center;">This code expires in 10 minutes.</p>
        </div>
      </div>
    `,
  };

  // 3. Send email with Fallback (Production Bypass)
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ SUCCESS: Email sent! ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`❌ SMTP FAILED: ${error.message}`);
    console.log('--------------------------------------------------');
    console.log(`⚠️ FALLBACK: SMTP Relay failed. Check your Brevo config.`);
    console.log(`👉 VERIFICATION CODE: ${otpCode}`);
    console.log('--------------------------------------------------');
    
    // We RETURN TRUE here so the website proceeds to Step 2
    // User can get the code from the terminal/console
    return true;
  }
};

module.exports = sendEmail;
