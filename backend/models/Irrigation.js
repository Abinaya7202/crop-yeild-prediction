const mongoose = require('mongoose');

const IrrigationSchema = new mongoose.Schema({
    crop: {
        type: String,
        required: true,
        unique: true
    },
    totalWater: {
        type: String,
        required: true
    },
    stages: [
        {
            stage: String,
            days: String,
            water: String,
            frequency: String,
            critical: { type: Boolean, default: false },
            tips: String
        }
    ],
    tips: [String],
    seasons: {
        Kharif: String,
        Rabi: String,
        Zaid: String,
        Plant: String,
        Ratoon: String,
        "Late Kharif": String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Irrigation', IrrigationSchema);
