const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Prediction = require('../models/Prediction');
const { getRecentActivities, formatActivity } = require('../utils/activityLogger');

// @route   GET api/dashboard/stats
// @desc    Get dashboard stats with real-time activities
// @access  Private
router.get('/stats', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        // Get prediction stats
        const totalPredictions = await Prediction.countDocuments({ user: req.user.id });
        const recentPredictions = await Prediction.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .limit(5);

        // Get recent activities
        const activities = await getRecentActivities(req.user.id, 10);
        const formattedActivities = activities.map(formatActivity);

        const stats = {
            weather: {
                temp: 28,
                condition: 'Sunny',
                location: user.location || 'Local Farm Area'
            },
            predictions: {
                pending: 0, // Can be calculated based on status if you add a status field
                completed: totalPredictions,
                total: totalPredictions
            },
            recentActivity: formattedActivities
        };

        res.json(stats);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
