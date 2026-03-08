const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const User = require('../models/User');
const { sendEmailOTP } = require('../utils/email');


// @route   POST api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', async (req, res) => {
    const { name, email, mobile, location, crops, password } = req.body;

    // Password validation
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(password)) {
        return res.status(400).json({ msg: 'Password must be at least 8 characters long and include at least one capital letter and one special character' });
    }

    try {
        let user = await User.findOne({ email });

        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        user = new User({
            name,
            email,
            mobile,
            location,
            crops,
            password
        });

        await user.save();

        const payload = {
            user: {
                id: user.id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                res.json({ token });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
    const { identifier, password } = req.body; // Identifier can be email

    try {
        // For simplicity, assuming identifier is email
        let user = await User.findOne({ email: identifier });

        // If not found by email, could try mobile, but skipping for MVP simplicity unless strict requirement

        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const payload = {
            user: {
                id: user.id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                res.json({ token });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET api/auth/user
// @desc    Get logged in user
// @access  Private
router.get('/user', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, upload.single('avatar'), async (req, res) => {
    const { name, location, mobile, crops } = req.body;

    // Build profile object
    const profileFields = {};
    if (name) profileFields.name = name;
    if (location) profileFields.location = location;
    if (mobile) profileFields.mobile = mobile;
    if (crops) profileFields.crops = Array.isArray(crops) ? crops : crops.split(',').map(crop => crop.trim());
    if (req.file) {
        // Assuming server is running on localhost:5000 - in prod use env var
        profileFields.avatar = `http://localhost:5000/uploads/${req.file.filename}`;
    }


    try {
        let user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: profileFields },
            { new: true }
        ).select('-password');

        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


/*
// @route   POST api/auth/forgot-password
// @desc    Send OTP for password reset (Step 1)
// @access  Public
router.post('/forgot-password', async (req, res) => {
    const { identifier } = req.body;

    try {
        let user = await User.findOne({
            $or: [
                { email: identifier },
                { mobile: identifier }
            ]
        });

        if (!user) {
            return res.status(404).json({ msg: 'User with this email or mobile does not exist' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // OTP expiry (10 minutes)
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        user.resetOTP = otp;
        user.resetOTPExpires = otpExpires;

        await user.save();

        // Send OTP via Email
        await sendEmailOTP(user.email, otp);

        // Log OTP to console (Mocking delivery)
        console.log(`[AUTH] OTP for user ${user.email} (${user.mobile}): ${otp}`);

        res.json({ msg: 'OTP sent successfully to your email address' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});
*/

/*
// @route   POST api/auth/verify-otp
// @desc    Verify OTP only (Step 2)
// @access  Public
router.post('/verify-otp', async (req, res) => {
    const { identifier, otp } = req.body;

    try {
        let user = await User.findOne({
            $or: [
                { email: identifier },
                { mobile: identifier }
            ],
            resetOTP: otp,
            resetOTPExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
        }

        res.json({ msg: 'OTP verified successfully. You can now reset your password.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});
*/

/*
// @route   POST api/auth/reset-password
// @desc    Reset password with OTP verification (Step 3)
// @access  Public
router.post('/reset-password', async (req, res) => {
    const { identifier, otp, newPassword } = req.body;

    // Password validation
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
        return res.status(400).json({ msg: 'Password must be at least 8 characters long and include at least one capital letter and one special character' });
    }

    try {
        let user = await User.findOne({
            $or: [
                { email: identifier },
                { mobile: identifier }
            ],
            resetOTP: otp,
            resetOTPExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid reset request or session expired' });
        }

        // Update password (pre-save hook will hash it)
        user.password = newPassword;
        user.resetOTP = null;
        user.resetOTPExpires = null;

        await user.save();

        res.json({ msg: 'Password reset successful. You can now login with your new password.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});
*/


module.exports = router;
