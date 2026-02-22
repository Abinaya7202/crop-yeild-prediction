const mongoose = require('mongoose');

const StateMandiSchema = new mongoose.Schema({
    state: {
        type: String,
        required: true,
        unique: true
    },
    primaryMandi: {
        type: String,
        required: true
    }
});

module.exports = mongoose.model('StateMandi', StateMandiSchema);
