// const crypto = require('crypto');
// const dns = require('dns').promises;
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const { validationResult } = require('express-validator');
// const { OAuth2Client } = require('google-auth-library');
// const pool = require('../config/db');
// const { isEmailConfigured, sendVerificationEmail } = require('../utils/emailService');

// const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// // JWT Token መፍጠሪያ ረዳት ፋንክሽን
// const generateToken = (user) => {
//   return jwt.sign(
//     { id: user.id, role: user.role },
//     process.env.JWT_SECRET,
//     { expiresIn: '7d' }
//   );
// };

// // ባለ 6-አሃዝ የኢሜይል ማረጋገጫ ኮድ መፍጠሪያ
// const generateVerificationCode = () => String(crypto.randomInt(100000, 1000000));

// // MySQL DATETIME format (YYYY-MM-DD HH:MM:SS)
// const toMySqlDateTime = (date) => date.toISOString().slice(0, 19).replace('T', ' ');

// // የኢሜይሉ Domain በእውነት ኢሜይል መቀበል የሚችል (MX Record ያለው) መሆኑን መፈተሻ
// const hasValidEmailDomain = async (email) => {
//   const domain = String(email || '').split('@')[1];
//   if (!domain) return false;
//   try {
//     const records = await dns.resolveMx(domain);
//     return Array.isArray(records) && records.length > 0;
//   } catch {
//     return false;
//   }
// };

// // 1. Register (አዲስ ተጠቃሚ መመዝገብ + ኢሜይል ማረጋገጫ ኮድ መላክ)
// const register = async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty()) {
//     return res.status(400).json({
//       message: errors.array()[0].msg,
//       errors: errors.array(),
//     });
//   }

//   const full_name = req.body.full_name.trim();
//   const email = req.body.email.trim().toLowerCase();
//   const { password, role } = req.body;

//   try {
//     // 1. የኢሜይሉ Domain ትክክለኛ መሆኑን በ DNS MX Record ማረጋገጥ
//     const domainValid = await hasValidEmailDomain(email);
//     if (!domainValid) {
//       return res.status(400).json({
//         message: 'Please enter a real, existing email address. This email domain cannot receive emails.',
//       });
//     }

//     // 2. SMTP ኢሜይል መላኪያ መዘጋጀቱን ማረጋገጥ
//     if (!isEmailConfigured()) {
//       return res.status(503).json({
//         message:
//           'Email verification service is not configured yet. Please use "Sign in with Google" or configure SMTP in server/.env.',
//       });
//     }

//     // 3. ኢሜይሉ ቀድሞ መኖሩን መፈተሽ
//     const [existingUsers] = await pool.query(
//       'SELECT id, email_verified FROM users WHERE email = ?',
//       [email]
//     );

//     if (existingUsers.length > 0 && Boolean(existingUsers[0].email_verified)) {
//       return res.status(409).json({
//         message: 'Email is already registered. Please sign in instead.',
//       });
//     }

//     // ለደህንነት ሲባል ከውጭ የሚመዘገብ ሰው 'admin' መሆን አይችልም (student ወይም instructor ብቻ)
//     const allowedRole = role === 'instructor' ? 'instructor' : 'student';
//     const [roles] = await pool.query('SELECT id FROM roles WHERE name = ?', [allowedRole]);
//     if (roles.length === 0) {
//       return res.status(500).json({ message: 'Role configuration error.' });
//     }

//     const password_hash = await bcrypt.hash(password, 10);
//     const code = generateVerificationCode();
//     const expiresAt = toMySqlDateTime(new Date(Date.now() + 15 * 60 * 1000));

//     let createdNewUserId = null;

//     if (existingUsers.length > 0) {
//       // ቀድሞ ተመዝግቦ ነገር ግን ኢሜይሉን ገና ያላረጋገጠ ከሆነ አዲስ ኮድ እንልካለን
//       await pool.query(
//         `UPDATE users
//          SET role_id = ?, full_name = ?, password_hash = ?,
//              verification_code = ?, verification_code_expires = ?
//          WHERE id = ?`,
//         [roles[0].id, full_name, password_hash, code, expiresAt, existingUsers[0].id]
//       );
//     } else {
//       const [result] = await pool.query(
//         `INSERT INTO users
//           (role_id, full_name, email, password_hash, email_verified, verification_code, verification_code_expires)
//          VALUES (?, ?, ?, ?, FALSE, ?, ?)`,
//         [roles[0].id, full_name, email, password_hash, code, expiresAt]
//       );
//       createdNewUserId = result.insertId;
//     }

//     try {
//       await sendVerificationEmail({ to: email, fullName: full_name, code });
//     } catch (mailError) {
//       console.error('Send verification email error:', mailError.message);
//       if (createdNewUserId) {
//         await pool.query('DELETE FROM users WHERE id = ?', [createdNewUserId]);
//       }
//       return res.status(500).json({
//         message:
//           'Unable to send verification email to this address. Please check your email address and try again.',
//       });
//     }

//     return res.status(201).json({
//       requiresVerification: true,
//       email,
//       message: `A 6-digit verification code has been sent to ${email}. Please check your inbox (and spam folder).`,
//     });
//   } catch (error) {
//     console.error('Register error:', error);
//     return res.status(500).json({ message: 'Server error during registration.' });
//   }
// };

// // 2. Verify Email with 6-Digit OTP Code
// const verifyEmail = async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty()) {
//     return res.status(400).json({
//       message: errors.array()[0].msg,
//       errors: errors.array(),
//     });
//   }

//   const email = req.body.email.trim().toLowerCase();
//   const code = req.body.code.trim();

//   try {
//     const [rows] = await pool.query(
//       `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, u.is_active,
//               u.email_verified, u.verification_code, u.verification_code_expires,
//               r.name AS role
//        FROM users u
//        JOIN roles r ON u.role_id = r.id
//        WHERE u.email = ?`,
//       [email]
//     );

//     if (rows.length === 0) {
//       return res.status(404).json({ message: 'Account not found for this email.' });
//     }

//     const user = rows[0];

//     if (Boolean(user.email_verified)) {
//       return res.status(400).json({ message: 'Email is already verified. Please sign in.' });
//     }

//     if (!user.verification_code || user.verification_code !== code) {
//       return res.status(400).json({ message: 'Invalid verification code. Please check and try again.' });
//     }

//     const now = new Date();
//     const expiry = user.verification_code_expires ? new Date(user.verification_code_expires) : null;
//     if (!expiry || expiry < now) {
//       return res.status(400).json({
//         message: 'Verification code has expired. Please click "Resend Code".',
//       });
//     }

//     await pool.query(
//       `UPDATE users
//        SET email_verified = TRUE, verification_code = NULL, verification_code_expires = NULL
//        WHERE id = ?`,
//       [user.id]
//     );

//     const safeUser = {
//       id: user.id,
//       full_name: user.full_name,
//       email: user.email,
//       role: user.role,
//       avatar_url: user.avatar_url,
//       bio: user.bio,
//     };

//     const token = generateToken(safeUser);

//     return res.json({
//       message: 'Email verified successfully! Welcome to AB Education.',
//       token,
//       user: safeUser,
//     });
//   } catch (error) {
//     console.error('Verify email error:', error);
//     return res.status(500).json({ message: 'Server error during email verification.' });
//   }
// };

// // 3. Resend Verification Code
// const resendVerification = async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty()) {
//     return res.status(400).json({
//       message: errors.array()[0].msg,
//       errors: errors.array(),
//     });
//   }

//   const email = req.body.email.trim().toLowerCase();

//   try {
//     if (!isEmailConfigured()) {
//       return res.status(503).json({
//         message: 'Email verification service is not configured yet.',
//       });
//     }

//     const [rows] = await pool.query(
//       'SELECT id, full_name, email_verified FROM users WHERE email = ?',
//       [email]
//     );

//     if (rows.length === 0) {
//       return res.status(404).json({ message: 'No account found with this email.' });
//     }

//     if (Boolean(rows[0].email_verified)) {
//       return res.status(400).json({ message: 'This email is already verified. Please sign in.' });
//     }

//     const code = generateVerificationCode();
//     const expiresAt = toMySqlDateTime(new Date(Date.now() + 15 * 60 * 1000));

//     await pool.query(
//       'UPDATE users SET verification_code = ?, verification_code_expires = ? WHERE id = ?',
//       [code, expiresAt, rows[0].id]
//     );

//     await sendVerificationEmail({ to: email, fullName: rows[0].full_name, code });

//     return res.json({
//       message: `A new 6-digit verification code has been sent to ${email}.`,
//     });
//   } catch (error) {
//     console.error('Resend verification error:', error);
//     return res.status(500).json({ message: 'Failed to resend verification email.' });
//   }
// };

// // 4. Login (መግቢያ)
// const login = async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty()) {
//     return res.status(400).json({
//       message: errors.array()[0].msg,
//       errors: errors.array(),
//     });
//   }

//   const email = req.body.email.trim().toLowerCase();
//   const { password } = req.body;

//   try {
//     const [rows] = await pool.query(
//       `SELECT u.id, u.full_name, u.email, u.password_hash, u.avatar_url, u.bio,
//               u.is_active, u.email_verified, r.name AS role
//        FROM users u
//        JOIN roles r ON u.role_id = r.id
//        WHERE u.email = ?`,
//       [email]
//     );

//     if (rows.length === 0) {
//       return res.status(401).json({ message: 'Invalid email or password.' });
//     }

//     const user = rows[0];

//     if (!user.is_active) {
//       return res.status(403).json({ message: 'Your account has been deactivated.' });
//     }

//     const isMatch = await bcrypt.compare(password, user.password_hash);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Invalid email or password.' });
//     }

//     if (!Boolean(user.email_verified)) {
//       return res.status(403).json({
//         message: 'Please verify your email address before signing in.',
//         requiresVerification: true,
//         email: user.email,
//       });
//     }

//     const safeUser = {
//       id: user.id,
//       full_name: user.full_name,
//       email: user.email,
//       role: user.role,
//       avatar_url: user.avatar_url,
//       bio: user.bio,
//     };

//     const token = generateToken(safeUser);

//     return res.json({
//       message: 'Login successful!',
//       token,
//       user: safeUser,
//     });
//   } catch (error) {
//     console.error('Login error:', error);
//     return res.status(500).json({ message: 'Server error during login.' });
//   }
// };

// // 5. Sign in / Sign up with Google (ትክክለኛ Verified Google Account ብቻ!)
// const googleAuth = async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty()) {
//     return res.status(400).json({
//       message: errors.array()[0].msg,
//       errors: errors.array(),
//     });
//   }

//   if (!process.env.GOOGLE_CLIENT_ID) {
//     return res.status(503).json({
//       message: 'Google Sign-In is not configured on the server yet. Add GOOGLE_CLIENT_ID to server/.env.',
//     });
//   }

//   const { credential, role } = req.body;

//   try {
//     // ከ Google የመጣውን ID Token በ Google Public Keys ማረጋገጥ
//     const ticket = await googleClient.verifyIdToken({
//       idToken: credential,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });

//     const payload = ticket.getPayload();
//     if (!payload || !payload.email || !payload.email_verified) {
//       return res.status(400).json({
//         message: 'Only valid, verified Google email accounts are allowed.',
//       });
//     }

//     const googleId = payload.sub;
//     const email = payload.email.trim().toLowerCase();
//     const fullName = (payload.name || email.split('@')[0]).trim().slice(0, 120);
//     const picture = payload.picture ? String(payload.picture).slice(0, 255) : null;

//     // ቀድሞ በ google_id ወይም በ email የተመዘገበ ተጠቃሚ መፈለግ
//     const [existingRows] = await pool.query(
//       `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, u.is_active,
//               u.google_id, u.email_verified, r.name AS role
//        FROM users u
//        JOIN roles r ON u.role_id = r.id
//        WHERE u.google_id = ? OR u.email = ?
//        LIMIT 1`,
//       [googleId, email]
//     );

//     if (existingRows.length > 0) {
//       const existing = existingRows[0];

//       if (!existing.is_active) {
//         return res.status(403).json({ message: 'Your account has been deactivated.' });
//       }

//       const nextAvatar = existing.avatar_url || picture;
//       if (!existing.google_id || !existing.email_verified || (!existing.avatar_url && picture)) {
//         await pool.query(
//           `UPDATE users
//            SET google_id = ?, email_verified = TRUE, avatar_url = ?,
//                verification_code = NULL, verification_code_expires = NULL
//            WHERE id = ?`,
//           [googleId, nextAvatar, existing.id]
//         );
//       }

//       const safeUser = {
//         id: existing.id,
//         full_name: existing.full_name,
//         email: existing.email,
//         role: existing.role,
//         avatar_url: nextAvatar,
//         bio: existing.bio,
//       };

//       const token = generateToken(safeUser);
//       return res.json({
//         message: 'Signed in with Google successfully!',
//         token,
//         user: safeUser,
//       });
//     }

//     // አዲስ ተጠቃሚ በ Google Account መፍጠር (student ወይም instructor ብቻ)
//     const allowedRole = role === 'instructor' ? 'instructor' : 'student';
//     const [roles] = await pool.query('SELECT id FROM roles WHERE name = ?', [allowedRole]);
//     if (roles.length === 0) {
//       return res.status(500).json({ message: 'Role configuration error.' });
//     }

//     // ጠንካራ Random Hash (Google ተጠቃሚዎች password_hash NOT NULL ህግን እንዲያሟሉ)
//     const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);

//     const [insertResult] = await pool.query(
//       `INSERT INTO users
//         (role_id, full_name, email, password_hash, avatar_url, google_id, email_verified)
//        VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
//       [roles[0].id, fullName, email, randomPasswordHash, picture, googleId]
//     );

//     const newUser = {
//       id: insertResult.insertId,
//       full_name: fullName,
//       email,
//       role: allowedRole,
//       avatar_url: picture,
//       bio: null,
//     };

//     const token = generateToken(newUser);

//     return res.status(201).json({
//       message: 'Account created with Google successfully!',
//       token,
//       user: newUser,
//     });
//   } catch (error) {
//     console.error('Google auth error:', error.message);
//     return res.status(401).json({
//       message: 'Google authentication failed. Please use a valid Google account and try again.',
//     });
//   }
// };

// // 6. Get Current Logged-in User
// const getMe = async (req, res) => {
//   try {
//     const [rows] = await pool.query(
//       `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, u.created_at, r.name AS role
//        FROM users u
//        JOIN roles r ON u.role_id = r.id
//        WHERE u.id = ?`,
//       [req.user.id]
//     );

//     if (rows.length === 0) {
//       return res.status(404).json({ message: 'User not found.' });
//     }

//     return res.json({ user: rows[0] });
//   } catch (error) {
//     console.error('GetMe error:', error);
//     return res.status(500).json({ message: 'Server error fetching profile.' });
//   }
// };

// // 7. Update Profile
// const updateProfile = async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty()) {
//     return res.status(400).json({
//       message: errors.array()[0].msg,
//       errors: errors.array(),
//     });
//   }

//   const { full_name, bio, avatar_url } = req.body;

//   try {
//     await pool.query(
//       'UPDATE users SET full_name = ?, bio = ?, avatar_url = ? WHERE id = ?',
//       [full_name.trim(), bio || null, avatar_url || null, req.user.id]
//     );

//     const [rows] = await pool.query(
//       `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, r.name AS role
//        FROM users u
//        JOIN roles r ON u.role_id = r.id
//        WHERE u.id = ?`,
//       [req.user.id]
//     );

//     return res.json({
//       message: 'Profile updated successfully!',
//       user: rows[0],
//     });
//   } catch (error) {
//     console.error('Update profile error:', error);
//     return res.status(500).json({ message: 'Server error updating profile.' });
//   }
// };

// // 8. Change Password (Strong Password Validation enforced via authRoutes)
// const changePassword = async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty()) {
//     return res.status(400).json({
//       message: errors.array()[0].msg,
//       errors: errors.array(),
//     });
//   }

//   const { currentPassword, newPassword } = req.body;

//   try {
//     const [rows] = await pool.query(
//       'SELECT password_hash FROM users WHERE id = ?',
//       [req.user.id]
//     );

//     const isMatch = await bcrypt.compare(currentPassword, rows[0].password_hash);
//     if (!isMatch) {
//       return res.status(400).json({ message: 'Current password is incorrect.' });
//     }

//     const newHash = await bcrypt.hash(newPassword, 10);
//     await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
//       newHash,
//       req.user.id,
//     ]);

//     return res.json({ message: 'Password changed successfully!' });
//   } catch (error) {
//     console.error('Change password error:', error);
//     return res.status(500).json({ message: 'Server error changing password.' });
//   }
// };

// module.exports = {
//   register,
//   verifyEmail,
//   resendVerification,
//   login,
//   googleAuth,
//   getMe,
//   updateProfile,
//   changePassword,
// };



const crypto = require('crypto');
const dns = require('dns').promises;
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { OAuth2Client } = require('google-auth-library');
const pool = require('../config/db');
const { isEmailConfigured, sendVerificationEmail } = require('../utils/emailService');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// JWT Token መፍጠሪያ ረዳት ፋንክሽን
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// ባለ 6-አሃዝ የኢሜይል ማረጋገጫ ኮድ መፍጠሪያ
const generateVerificationCode = () => String(crypto.randomInt(100000, 1000000));

// MySQL DATETIME format (YYYY-MM-DD HH:MM:SS) - Local Time
const toMySqlDateTime = (date) => {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
};

// የኢሜይሉ Domain በእውነት ኢሜይል መቀበል የሚችል (MX Record ያለው) መሆኑን መፈተሻ
const hasValidEmailDomain = async (email) => {
  const domain = String(email || '').split('@')[1];
  if (!domain) return false;
  try {
    const records = await dns.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  }
};

// 1. Register (አዲስ ተጠቃሚ መመዝገብ + ኢሜይል ማረጋገጫ ኮድ መላክ)
const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const full_name = req.body.full_name.trim();
  const email = req.body.email.trim().toLowerCase();
  const { password, role } = req.body;

  try {
    // 1. የኢሜይሉ Domain ትክክለኛ መሆኑን በ DNS MX Record ማረጋገጥ
    const domainValid = await hasValidEmailDomain(email);
    if (!domainValid) {
      return res.status(400).json({
        message: 'Please enter a real, existing email address. This email domain cannot receive emails.',
      });
    }

    // 2. SMTP ኢሜይል መላኪያ መዘጋጀቱን ማረጋገጥ
    if (!isEmailConfigured()) {
      return res.status(503).json({
        message:
          'Email verification service is not configured yet. Please use "Sign in with Google" or configure SMTP in server/.env.',
      });
    }

    // 3. ኢሜይሉ ቀድሞ መኖሩን መፈተሽ
    const [existingUsers] = await pool.query(
      'SELECT id, email_verified FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0 && Boolean(existingUsers[0].email_verified)) {
      return res.status(409).json({
        message: 'Email is already registered. Please sign in instead.',
      });
    }

    // ለደህንነት ሲባል ከውጭ የሚመዘገብ ሰው 'admin' መሆን አይችልም (student ወይም instructor ብቻ)
    const allowedRole = role === 'instructor' ? 'instructor' : 'student';
    const [roles] = await pool.query('SELECT id FROM roles WHERE name = ?', [allowedRole]);
    if (roles.length === 0) {
      return res.status(500).json({ message: 'Role configuration error.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const code = generateVerificationCode();
    const expiresAt = toMySqlDateTime(new Date(Date.now() + 15 * 60 * 1000));

    let createdNewUserId = null;

    if (existingUsers.length > 0) {
      // ቀድሞ ተመዝግቦ ነገር ግን ኢሜይሉን ገና ያላረጋገጠ ከሆነ አዲስ ኮድ እንልካለን
      await pool.query(
        `UPDATE users
         SET role_id = ?, full_name = ?, password_hash = ?,
             verification_code = ?, verification_code_expires = ?
         WHERE id = ?`,
        [roles[0].id, full_name, password_hash, code, expiresAt, existingUsers[0].id]
      );
    } else {
      const [result] = await pool.query(
        `INSERT INTO users
          (role_id, full_name, email, password_hash, email_verified, verification_code, verification_code_expires)
         VALUES (?, ?, ?, ?, FALSE, ?, ?)`,
        [roles[0].id, full_name, email, password_hash, code, expiresAt]
      );
      createdNewUserId = result.insertId;
    }

    try {
      await sendVerificationEmail({ to: email, fullName: full_name, code });
    } catch (mailError) {
      console.error('Send verification email error:', mailError.message);
      if (createdNewUserId) {
        await pool.query('DELETE FROM users WHERE id = ?', [createdNewUserId]);
      }
      return res.status(500).json({
        message:
          'Unable to send verification email to this address. Please check your email address and try again.',
      });
    }

    return res.status(201).json({
      requiresVerification: true,
      email,
      message: `A 6-digit verification code has been sent to ${email}. Please check your inbox (and spam folder).`,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
};

// 2. Verify Email with 6-Digit OTP Code
const verifyEmail = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const email = req.body.email.trim().toLowerCase();
  const code = req.body.code.trim();

  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, u.is_active,
              u.email_verified, u.verification_code, u.verification_code_expires,
              r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = ?`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Account not found for this email.' });
    }

    const user = rows[0];

    if (Boolean(user.email_verified)) {
      return res.status(400).json({ message: 'Email is already verified. Please sign in.' });
    }

    if (!user.verification_code || user.verification_code !== code) {
      return res.status(400).json({ message: 'Invalid verification code. Please check and try again.' });
    }

    const now = new Date();
    const expiry = user.verification_code_expires ? new Date(user.verification_code_expires) : null;
    if (!expiry || expiry < now) {
      return res.status(400).json({
        message: 'Verification code has expired. Please click "Resend Code".',
      });
    }

    await pool.query(
      `UPDATE users
       SET email_verified = TRUE, verification_code = NULL, verification_code_expires = NULL
       WHERE id = ?`,
      [user.id]
    );

    const safeUser = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
      bio: user.bio,
    };

    const token = generateToken(safeUser);

    return res.json({
      message: 'Email verified successfully! Welcome to AB Education.',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Verify email error:', error);
    return res.status(500).json({ message: 'Server error during email verification.' });
  }
};

// 3. Resend Verification Code
const resendVerification = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const email = req.body.email.trim().toLowerCase();

  try {
    if (!isEmailConfigured()) {
      return res.status(503).json({
        message: 'Email verification service is not configured yet.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email_verified FROM users WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No account found with this email.' });
    }

    if (Boolean(rows[0].email_verified)) {
      return res.status(400).json({ message: 'This email is already verified. Please sign in.' });
    }

    const code = generateVerificationCode();
    const expiresAt = toMySqlDateTime(new Date(Date.now() + 15 * 60 * 1000));

    await pool.query(
      'UPDATE users SET verification_code = ?, verification_code_expires = ? WHERE id = ?',
      [code, expiresAt, rows[0].id]
    );

    await sendVerificationEmail({ to: email, fullName: rows[0].full_name, code });

    return res.json({
      message: `A new 6-digit verification code has been sent to ${email}.`,
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    return res.status(500).json({ message: 'Failed to resend verification email.' });
  }
};

// 4. Login (መግቢያ)
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const email = req.body.email.trim().toLowerCase();
  const { password } = req.body;

  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.avatar_url, u.bio,
              u.is_active, u.email_verified, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = ?`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = rows[0];

    if (!user.is_active) {
      return res.status(403).json({ message: 'Your account has been deactivated.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!Boolean(user.email_verified)) {
      return res.status(403).json({
        message: 'Please verify your email address before signing in.',
        requiresVerification: true,
        email: user.email,
      });
    }

    const safeUser = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
      bio: user.bio,
    };

    const token = generateToken(safeUser);

    return res.json({
      message: 'Login successful!',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
};

// 5. Sign in / Sign up with Google (ትክክለኛ Verified Google Account ብቻ!)
const googleAuth = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(503).json({
      message: 'Google Sign-In is not configured on the server yet. Add GOOGLE_CLIENT_ID to server/.env.',
    });
  }

  const { credential, role } = req.body;

  try {
    // ከ Google የመጣውን ID Token በ Google Public Keys ማረጋገጥ
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.email_verified) {
      return res.status(400).json({
        message: 'Only valid, verified Google email accounts are allowed.',
      });
    }

    const googleId = payload.sub;
    const email = payload.email.trim().toLowerCase();
    const fullName = (payload.name || email.split('@')[0]).trim().slice(0, 120);
    const picture = payload.picture ? String(payload.picture).slice(0, 255) : null;

    // ቀድሞ በ google_id ወይም በ email የተመዘገበ ተጠቃሚ መፈለግ
    const [existingRows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, u.is_active,
              u.google_id, u.email_verified, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.google_id = ? OR u.email = ?
       LIMIT 1`,
      [googleId, email]
    );

    if (existingRows.length > 0) {
      const existing = existingRows[0];

      if (!existing.is_active) {
        return res.status(403).json({ message: 'Your account has been deactivated.' });
      }

      const nextAvatar = existing.avatar_url || picture;
      if (!existing.google_id || !existing.email_verified || (!existing.avatar_url && picture)) {
        await pool.query(
          `UPDATE users
           SET google_id = ?, email_verified = TRUE, avatar_url = ?,
               verification_code = NULL, verification_code_expires = NULL
           WHERE id = ?`,
          [googleId, nextAvatar, existing.id]
        );
      }

      const safeUser = {
        id: existing.id,
        full_name: existing.full_name,
        email: existing.email,
        role: existing.role,
        avatar_url: nextAvatar,
        bio: existing.bio,
      };

      const token = generateToken(safeUser);
      return res.json({
        message: 'Signed in with Google successfully!',
        token,
        user: safeUser,
      });
    }

    // አዲስ ተጠቃሚ በ Google Account መፍጠር (student ወይም instructor ብቻ)
    const allowedRole = role === 'instructor' ? 'instructor' : 'student';
    const [roles] = await pool.query('SELECT id FROM roles WHERE name = ?', [allowedRole]);
    if (roles.length === 0) {
      return res.status(500).json({ message: 'Role configuration error.' });
    }

    // ጠንካራ Random Hash (Google ተጠቃሚዎች password_hash NOT NULL ህግን እንዲያሟሉ)
    const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);

    const [insertResult] = await pool.query(
      `INSERT INTO users
        (role_id, full_name, email, password_hash, avatar_url, google_id, email_verified)
       VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
      [roles[0].id, fullName, email, randomPasswordHash, picture, googleId]
    );

    const newUser = {
      id: insertResult.insertId,
      full_name: fullName,
      email,
      role: allowedRole,
      avatar_url: picture,
      bio: null,
    };

    const token = generateToken(newUser);

    return res.status(201).json({
      message: 'Account created with Google successfully!',
      token,
      user: newUser,
    });
  } catch (error) {
    console.error('Google auth error:', error.message);
    return res.status(401).json({
      message: 'Google authentication failed. Please use a valid Google account and try again.',
    });
  }
};

// 6. Get Current Logged-in User
const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, u.created_at, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ user: rows[0] });
  } catch (error) {
    console.error('GetMe error:', error);
    return res.status(500).json({ message: 'Server error fetching profile.' });
  }
};

// 7. Update Profile
const updateProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const { full_name, bio, avatar_url } = req.body;

  try {
    await pool.query(
      'UPDATE users SET full_name = ?, bio = ?, avatar_url = ? WHERE id = ?',
      [full_name.trim(), bio || null, avatar_url || null, req.user.id]
    );

    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [req.user.id]
    );

    return res.json({
      message: 'Profile updated successfully!',
      user: rows[0],
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ message: 'Server error updating profile.' });
  }
};

// 8. Change Password (Strong Password Validation enforced via authRoutes)
const changePassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const { currentPassword, newPassword } = req.body;

  try {
    const [rows] = await pool.query(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    const isMatch = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
      newHash,
      req.user.id,
    ]);

    return res.json({ message: 'Password changed successfully!' });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ message: 'Server error changing password.' });
  }
};

module.exports = {
  register,
  verifyEmail,
  resendVerification,
  login,
  googleAuth,
  getMe,
  updateProfile,
  changePassword,
};