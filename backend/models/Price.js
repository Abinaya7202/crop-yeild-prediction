const mongoose = require('mongoose');

const PriceSchema = new mongoose.Schema({
    crop: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    basePrice: {
        type: Number,
        required: true
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Price', PriceSchema);
