const express = require('express');
const router = express.Router();
const axios = require('axios');

// ML Service URL (FastAPI)
const ML_SERVICE_URL = 'http://127.0.0.1:8000';

const Prediction = require('../models/Prediction');
const auth = require('../middleware/auth');
const { logActivity } = require('../utils/activityLogger');

// @route   GET api/predictions/user
// @desc    Get logged-in user's predictions
// @access  Private
router.get('/user', auth, async (req, res) => {
    try {
        const predictions = await Prediction.find({ user: req.user.id })
            .sort({ createdAt: -1 });
        res.json(predictions);
    } catch (error) {
        console.error('Error fetching user predictions:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST api/predictions/yield
// @desc    Get crop yield prediction and save to history
// @access  Public (saves if token provided)
router.post('/yield', async (req, res) => {
    try {
        const response = await axios.post(`${ML_SERVICE_URL}/predict`, req.body);

        // Attempt to save to DB if token is present
        const token = req.header('x-auth-token');
        if (token) {
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const userId = decoded.user.id;

                const newPrediction = new Prediction({
                    user: userId,
                    crop: req.body.crop,
                    state: req.body.state,
                    soilType: req.body.soil_type,
                    season: req.body.season,
                    area: req.body.area,
                    rainfall: req.body.rainfall,
                    fertilizer: req.body.fertilizer,
                    pesticide: req.body.pesticide,
                    yieldResult: response.data.predicted_yield
                });
                await newPrediction.save();

                // Log activity
                await logActivity(
                    userId,
                    'prediction',
                    'created',
                    `Predicted yield for ${req.body.crop} in ${req.body.state}`,
                    {
                        crop: req.body.crop,
                        state: req.body.state,
                        yield: response.data.predicted_yield
                    }
                );
            } catch (authError) {
                console.log('User not logged in or invalid token, skipping DB save');
            }
        }

        res.json(response.data);
    } catch (error) {
        console.error('Error calling ML service (Yield):', error.message);
        res.status(500).json({ message: 'Error in ML Yield service', error: error.message });
    }
});

module.exports = router;

