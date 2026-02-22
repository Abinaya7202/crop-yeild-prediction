const mongoose = require('mongoose');

const CropSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    emoji: String,
    color: String,
    desc: String
});

module.exports = mongoose.model('Crop', CropSchema);
