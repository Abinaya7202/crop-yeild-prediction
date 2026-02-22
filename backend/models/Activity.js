const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['prediction', 'fertilizer', 'irrigation', 'disease', 'pest', 'price', 'profile', 'crop'],
        required: true
    },
    action: {
        type: String,
        enum: ['created', 'viewed', 'updated', 'searched', 'downloaded'],
        required: true
    },
    description: {
        type: String,
        required: true
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed, // Flexible field for additional data
        default: {}
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
ActivitySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', ActivitySchema);
