const nodemailer = require('nodemailer');

const sendEmailOTP = async (email, otp) => {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass) {
        console.warn('[Email] Missing credentials in .env. Email not sent, but proceeding for development.');
        return false;
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail', // You can change this or use a generic SMTP config
            auth: {
                user: user,
                pass: pass
            }
        });

        const mailOptions = {
            from: `"Crop Yield Prediction" <${user}>`,
            to: email,
            subject: 'Password Reset OTP',
            text: `Your OTP for Crop Yield Prediction password reset is ${otp}. Valid for 10 minutes.`,
            html: `<h3>Password Reset OTP</h3><p>Your OTP for Crop Yield Prediction password reset is <b>${otp}</b>. Valid for 10 minutes.</p>`
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`[Email] OTP sent successfully to ${email}. Info: ${info.response}`);
        return true;
    } catch (err) {
        console.error('[Email] Error sending email:', err.message);
        return false;
    }
};

module.exports = { sendEmailOTP };
