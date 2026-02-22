const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { logActivity, getRecentActivities, formatActivity } = require('../utils/activityLogger');

// @route   POST api/activities/log
// @desc    Log a user activity
// @access  Private
router.post('/log', auth, async (req, res) => {
    try {
        const { type, action, description, metadata } = req.body;

        if (!type || !action || !description) {
            return res.status(400).json({ msg: 'Type, action, and description are required' });
        }

        const activity = await logActivity(
            req.user.id,
            type,
            action,
            description,
            metadata || {}
        );

        if (activity) {
            res.json({ success: true, activity: formatActivity(activity) });
        } else {
            res.status(500).json({ msg: 'Failed to log activity' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/activities/recent
// @desc    Get recent activities for logged-in user
// @access  Private
router.get('/recent', auth, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const activities = await getRecentActivities(req.user.id, limit);
        const formattedActivities = activities.map(formatActivity);
        res.json(formattedActivities);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/activities/count
// @desc    Get activity count by type
// @access  Private
router.get('/count', auth, async (req, res) => {
    try {
        const Activity = require('../models/Activity');

        const counts = await Activity.aggregate([
            { $match: { user: req.user.id } },
            { $group: { _id: '$type', count: { $sum: 1 } } }
        ]);

        const countMap = {};
        counts.forEach(item => {
            countMap[item._id] = item.count;
        });

        res.json(countMap);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
