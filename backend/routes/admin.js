const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const auth = require('../middleware/auth'); // Reusing auth middleware, might need adjustment if separate admin verify needed

// Registration disabled as per requirements
/*
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        let admin = await Admin.findOne({ email });

        if (admin) {
            return res.status(400).json({ msg: 'Admin already exists' });
        }

        admin = new Admin({
            name,
            email,
            password
        });

        await admin.save();

        const payload = {
            user: { // Using 'user' key to allow reusing existing auth middleware which looks for req.user
                id: admin.id,
                role: 'admin'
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
*/

// @route   POST api/admin/login
// @desc    Authenticate admin & get token
// @access  Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        let admin = await Admin.findOne({ email });

        if (!admin) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await admin.matchPassword(password);

        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const payload = {
            user: {
                id: admin.id,
                role: 'admin'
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

const User = require('../models/User');

// @route   GET api/admin/dashboard
// @desc    Get admin dashboard stats
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
    // Basic protection check (optional: verify role === 'admin')
    // if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });

    try {
        const admin = await Admin.findById(req.user.id).select('-password');
        const users = await User.find().select('-password');
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);

        const todayPredictions = await Prediction.countDocuments({
            createdAt: { $gte: today }
        });

        const yesterdayPredictions = await Prediction.countDocuments({
            createdAt: { $gte: yesterday, $lt: today }
        });

        const totalPredictions = await Prediction.countDocuments();

        res.json({
            msg: 'Welcome to Admin Dashboard',
            admin,
            users,
            stats: {
                totalUsers: users.length,
                totalPredictions,
                todayPredictions,
                yesterdayPredictions
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// @route   GET api/admin/users
// @desc    Get all users
// @access  Private
router.get('/users', auth, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/admin/users/:id
// @desc    Update user
// @access  Private
router.put('/users/:id', auth, async (req, res) => {
    try {
        const { name, email, mobile, location } = req.body;
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: { name, email, mobile, location } },
            { new: true }
        ).select('-password');
        res.json(updatedUser);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/admin/users/:id
// @desc    Delete user
// @access  Private
router.delete('/users/:id', auth, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ msg: 'User deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


const Prediction = require('../models/Prediction');

// @route   GET api/admin/predictions
// @desc    Get all prediction records
// @access  Private
router.get('/predictions', auth, async (req, res) => {
    try {
        const predictions = await Prediction.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        const totalPredictions = await Prediction.countDocuments();
        const uniqueUsers = await Prediction.distinct('user');

        res.json({
            predictions,
            stats: {
                totalPredictions,
                totalUsersPredicting: uniqueUsers.length
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


const Fertilizer = require('../models/Fertilizer');

// @route   GET api/admin/fertilizers
// @desc    Get all fertilizer data
// @access  Private
router.get('/fertilizers', auth, async (req, res) => {
    try {
        const fertilizers = await Fertilizer.find().sort({ crop: 1 });
        res.json(fertilizers);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/admin/fertilizers
// @desc    Add new fertilizer data
// @access  Private
router.post('/fertilizers', auth, async (req, res) => {
    try {
        const newFertilizer = new Fertilizer(req.body);
        const fertilizer = await newFertilizer.save();
        res.json(fertilizer);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/admin/fertilizers/:id
// @desc    Update fertilizer data
// @access  Private
router.put('/fertilizers/:id', auth, async (req, res) => {
    try {
        const updatedFertilizer = await Fertilizer.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        res.json(updatedFertilizer);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/admin/fertilizers/:id
// @desc    Delete fertilizer data
// @access  Private
router.delete('/fertilizers/:id', auth, async (req, res) => {
    try {
        await Fertilizer.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Fertilizer data deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

const Pest = require('../models/Pest');

// @route   GET api/admin/pests
// @desc    Get all pest data
// @access  Private
router.get('/pests', auth, async (req, res) => {
    try {
        const pests = await Pest.find().sort({ crop: 1, name: 1 });
        res.json(pests);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/admin/pests
// @desc    Add new pest data
// @access  Private
router.post('/pests', auth, async (req, res) => {
    try {
        const newPest = new Pest(req.body);
        const pest = await newPest.save();
        res.json(pest);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/admin/pests/:id
// @desc    Update pest data
// @access  Private
router.put('/pests/:id', auth, async (req, res) => {
    try {
        const updatedPest = await Pest.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        res.json(updatedPest);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/admin/pests/:id
// @desc    Delete pest data
// @access  Private
router.delete('/pests/:id', auth, async (req, res) => {
    try {
        await Pest.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Pest data deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

const Irrigation = require('../models/Irrigation');

// @route   GET api/admin/irrigation
// @desc    Get all irrigation data
// @access  Private
router.get('/irrigation', auth, async (req, res) => {
    try {
        const data = await Irrigation.find().sort({ crop: 1 });
        res.json(data);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/admin/irrigation
// @desc    Add new irrigation data
// @access  Private
router.post('/irrigation', auth, async (req, res) => {
    try {
        const newData = new Irrigation(req.body);
        const savedData = await newData.save();
        res.json(savedData);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/admin/irrigation/:id
// @desc    Update irrigation data
// @access  Private
router.put('/irrigation/:id', auth, async (req, res) => {
    try {
        const updated = await Irrigation.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/admin/irrigation/:id
// @desc    Delete irrigation data
// @access  Private
router.delete('/irrigation/:id', auth, async (req, res) => {
    try {
        await Irrigation.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Irrigation data deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Disease Management Routes
router.get('/diseases', auth, async (req, res) => {
    try {
        const CropDisease = require('../models/CropDisease');
        const diseases = await CropDisease.find().sort({ crop: 1 });
        res.json(diseases);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/diseases', auth, async (req, res) => {
    const CropDisease = require('../models/CropDisease');
    const { crop, diseases } = req.body;
    const newDiseaseData = new CropDisease({ crop, diseases });

    try {
        const savedData = await newDiseaseData.save();
        res.status(201).json(savedData);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/diseases/:id', auth, async (req, res) => {
    const CropDisease = require('../models/CropDisease');
    try {
        const updatedData = await CropDisease.findByIdAndUpdate(
            req.params.id,
            { ...req.body, lastUpdated: Date.now() },
            { new: true }
        );
        res.json(updatedData);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/diseases/:id', auth, async (req, res) => {
    const CropDisease = require('../models/CropDisease');
    try {
        await CropDisease.findByIdAndDelete(req.params.id);
        res.json({ message: 'Disease record deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Price Management Routes
router.get('/prices', auth, async (req, res) => {
    try {
        const Price = require('../models/Price');
        const prices = await Price.find().sort({ crop: 1 });
        res.json(prices);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/prices', auth, async (req, res) => {
    const Price = require('../models/Price');
    const { crop, basePrice } = req.body;
    try {
        const newPrice = new Price({ crop, basePrice });
        await newPrice.save();
        res.status(201).json(newPrice);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/prices/:id', auth, async (req, res) => {
    const Price = require('../models/Price');
    try {
        const updated = await Price.findByIdAndUpdate(
            req.params.id,
            { ...req.body, lastUpdated: Date.now() },
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/prices/:id', auth, async (req, res) => {
    const Price = require('../models/Price');
    try {
        await Price.findByIdAndDelete(req.params.id);
        res.json({ message: 'Price record deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// StateMandi Management Routes
router.get('/mandis', auth, async (req, res) => {
    try {
        const StateMandi = require('../models/StateMandi');
        const mandis = await StateMandi.find().sort({ state: 1 });
        res.json(mandis);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/mandis', auth, async (req, res) => {
    const StateMandi = require('../models/StateMandi');
    try {
        const newMandi = new StateMandi(req.body);
        await newMandi.save();
        res.status(201).json(newMandi);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/mandis/:id', auth, async (req, res) => {
    const StateMandi = require('../models/StateMandi');
    try {
        const updated = await StateMandi.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/mandis/:id', auth, async (req, res) => {
    const StateMandi = require('../models/StateMandi');
    try {
        await StateMandi.findByIdAndDelete(req.params.id);
        res.json({ message: 'Mandi record deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Crop Metadata Management
router.get('/crops', auth, async (req, res) => {
    try {
        const Crop = require('../models/Crop');
        const crops = await Crop.find().sort({ name: 1 });
        res.json(crops);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/crops', auth, async (req, res) => {
    const Crop = require('../models/Crop');
    try {
        const newCrop = new Crop(req.body);
        await newCrop.save();
        res.status(201).json(newCrop);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/crops/:id', auth, async (req, res) => {
    const Crop = require('../models/Crop');
    try {
        const updated = await Crop.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/crops/:id', auth, async (req, res) => {
    const Crop = require('../models/Crop');
    try {
        await Crop.findByIdAndDelete(req.params.id);
        res.json({ message: 'Crop deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// State-Crop Mapping Management
router.get('/mappings', auth, async (req, res) => {
    try {
        const StateMapping = require('../models/StateMapping');
        const mappings = await StateMapping.find().sort({ state: 1 });
        res.json(mappings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/mappings', auth, async (req, res) => {
    const StateMapping = require('../models/StateMapping');
    try {
        const newMapping = new StateMapping(req.body);
        await newMapping.save();
        res.status(201).json(newMapping);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/mappings/:id', auth, async (req, res) => {
    const StateMapping = require('../models/StateMapping');
    try {
        const updated = await StateMapping.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/mappings/:id', auth, async (req, res) => {
    const StateMapping = require('../models/StateMapping');
    try {
        await StateMapping.findByIdAndDelete(req.params.id);
        res.json({ message: 'Mapping deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
