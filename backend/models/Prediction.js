const mongoose = require('mongoose');

const PredictionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    crop: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    soilType: {
        type: String
    },
    season: {
        type: String,
        required: true
    },
    area: {
        type: Number,
        required: true
    },
    rainfall: {
        type: Number
    },
    fertilizer: {
        type: Number
    },
    pesticide: {
        type: Number
    },
    yieldResult: {
        type: Number,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Prediction', PredictionSchema);
