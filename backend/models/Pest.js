const mongoose = require('mongoose');

const PestSchema = new mongoose.Schema({
    crop: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    type: String,
    severity: String,
    riskLevel: String,
    easySymptoms: String,
    damage: String,
    easyPrevention: String,
    control: String,
    season: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create a compound index to ensure we don't have duplicate pests for the same crop
PestSchema.index({ crop: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Pest', PestSchema);
