const mongoose = require('mongoose');

const StateMappingSchema = new mongoose.Schema({
    state: {
        type: String,
        required: true,
        unique: true
    },
    crops: [String] // Array of crop names
});

module.exports = mongoose.model('StateMapping', StateMappingSchema);
