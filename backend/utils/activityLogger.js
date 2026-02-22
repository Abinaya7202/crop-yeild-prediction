const Activity = require('../models/Activity');

/**
 * Log user activity
 * @param {String} userId - User ID
 * @param {String} type - Activity type (prediction, fertilizer, etc.)
 * @param {String} action - Action performed (created, viewed, etc.)
 * @param {String} description - Human-readable description
 * @param {Object} metadata - Additional data (optional)
 */
const logActivity = async (userId, type, action, description, metadata = {}) => {
    try {
        const activity = new Activity({
            user: userId,
            type,
            action,
            description,
            metadata
        });
        await activity.save();
        return activity;
    } catch (error) {
        console.error('Error logging activity:', error);
        // Don't throw error - activity logging should not break main functionality
        return null;
    }
};

/**
 * Get recent activities for a user
 * @param {String} userId - User ID
 * @param {Number} limit - Number of activities to fetch (default: 10)
 */
const getRecentActivities = async (userId, limit = 10) => {
    try {
        const activities = await Activity.find({ user: userId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
        return activities;
    } catch (error) {
        console.error('Error fetching activities:', error);
        return [];
    }
};

/**
 * Format activity for display
 * @param {Object} activity - Activity object
 */
const formatActivity = (activity) => {
    const now = new Date();
    const activityDate = new Date(activity.createdAt);
    const diffMs = now - activityDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    let timeAgo;
    if (diffMins < 1) {
        timeAgo = 'Just now';
    } else if (diffMins < 60) {
        timeAgo = `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
        timeAgo = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffDays === 1) {
        timeAgo = 'Yesterday';
    } else if (diffDays < 7) {
        timeAgo = `${diffDays} days ago`;
    } else {
        timeAgo = activityDate.toLocaleDateString();
    }

    // Map activity types to badge styles
    const typeStyles = {
        prediction: 'success',
        fertilizer: 'info',
        irrigation: 'primary',
        disease: 'warning',
        pest: 'danger',
        price: 'secondary',
        profile: 'dark',
        crop: 'success'
    };

    return {
        id: activity._id,
        type: typeStyles[activity.type] || 'info',
        text: activity.description,
        time: timeAgo,
        icon: getActivityIcon(activity.type),
        metadata: activity.metadata
    };
};

/**
 * Get icon for activity type
 */
const getActivityIcon = (type) => {
    const icons = {
        prediction: 'bi-graph-up-arrow',
        fertilizer: 'bi-droplet-fill',
        irrigation: 'bi-water',
        disease: 'bi-virus',
        pest: 'bi-bug-fill',
        price: 'bi-currency-exchange',
        profile: 'bi-person-circle',
        crop: 'bi-flower1'
    };
    return icons[type] || 'bi-info-circle';
};

module.exports = {
    logActivity,
    getRecentActivities,
    formatActivity,
    getActivityIcon
};
