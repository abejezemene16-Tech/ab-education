const nodemailer = require('nodemailer');

const getSmtpConfig = () => {
  const user = process.env.SMTP_USER || process.env.EMAIL_USER || '';
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || '';
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const from = process.env.SMTP_FROM || `AB Education <${user}>`;

  return { host, port, user, pass, from };
};

const isEmailConfigured = () => {
  const { user, pass } = getSmtpConfig();
  return Boolean(user && pass);
};

const sendVerificationEmail = async ({ to, fullName, code }) => {
  const { host, port, user, pass, from } = getSmtpConfig();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #2563eb; padding: 20px 24px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 22px;">AB Education</h1>
        <p style="color: #fef08a; margin: 4px 0 0; font-size: 12px; font-weight: bold;">EMAIL VERIFICATION</p>
      </div>
      <div style="padding: 28px 24px; background-color: #ffffff; color: #0f172a;">
        <p style="font-size: 15px; margin-top: 0;">Hello <strong>${fullName}</strong>,</p>
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">
          Thank you for creating an account on <strong>AB Education</strong>. Please enter the 6-digit verification code below to confirm your email address:
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <span style="display: inline-block; background-color: #eff6ff; border: 2px solid #2563eb; color: #1d4ed8; font-size: 30px; font-weight: bold; letter-spacing: 8px; padding: 12px 24px; border-radius: 10px;">
            ${code}
          </span>
        </div>
        <p style="font-size: 13px; color: #64748b;">
          This code will expire in <strong>15 minutes</strong>. If you did not request this, you can safely ignore this email.
        </p>
      </div>
      <div style="background-color: #f8fafc; padding: 14px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;">
        &copy; ${new Date().getFullYear()} AB Education. All rights reserved.
      </div>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    subject: `${code} is your AB Education verification code`,
    text: `Hello ${fullName}, your AB Education email verification code is ${code}. It expires in 15 minutes.`,
    html,
  });
};

module.exports = {
  isEmailConfigured,
  sendVerificationEmail,
};