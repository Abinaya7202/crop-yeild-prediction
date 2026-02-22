const mongoose = require('mongoose');

const CropDiseaseSchema = new mongoose.Schema({
    crop: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    diseases: {
        type: Array, // Flexible array
        default: []
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('CropDisease', CropDiseaseSchema);
