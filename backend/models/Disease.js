const mongoose = require('mongoose');

const DiseaseSchema = new mongoose.Schema({
    crop: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    diseases: [{
        name: String,
        pathogen: String,
        type: String,
        severity: String,
        possibility: String,
        riskLevel: String,
        symptoms: [String],
        prevention: [String],
        tempRange: String,
        humidityRange: String
    }],
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Disease', DiseaseSchema);
