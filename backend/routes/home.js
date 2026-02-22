const express = require('express');
const router = express.Router();

const FEATURES = [
    {
        title: "Predict Crop Yield",
        description: "Accurate yield prediction using AI models tailored for varied terrains.",
        image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800",
        icon: "📈",
        color: "#16a34a"
    },
    {
        title: "Estimate Profit",
        description: "Maximize your earnings by estimating profit using predicted yield and current market prices.",
        image: "https://images.unsplash.com/photo-1593113630400-ea4288922497?w=800",
        icon: "💰",
        color: "#2563eb"
    },
    {
        title: "Pest Risk Analysis",
        description: "Stay ahead of potential threats by detecting pest and disease risks early with AI.",
        image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800",
        icon: "🐛",
        color: "#dc2626"
    }
];

// @route   GET api/home/features
// @desc    Get homepage features carousel data
// @access  Public
router.get('/features', (req, res) => {
    res.json(FEATURES);
});

module.exports = router;
