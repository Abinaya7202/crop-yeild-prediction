const mongoose = require('mongoose');

const FertilizerSchema = new mongoose.Schema({
    crop: {
        type: String,
        required: true,
        unique: true
    },
    npk: {
        type: String,
        required: true
    },
    basal: {
        urea: String,
        dap: String,
        mop: String,
        gypsum: String,
        ssp: String,
        perAcre: { type: Boolean, default: true }
    },
    topDressing: [
        {
            stage: String,
            fertilizer: String,
            tip: String
        }
    ],
    organic: String,
    micronutrients: String,
    tips: [String],
    soilSpecific: {
        alluvial: String,
        black: String,
        red: String,
        laterite: String,
        desert: String,
        mountain: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Fertilizer', FertilizerSchema);
