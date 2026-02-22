const express = require('express');
const router = express.Router();

// State-Crop Map (Synced from crops.js for comprehensive data)
const STATE_CROP_MAP = {
    "Andhra Pradesh": ["groundnut", "jowar", "maize", "rice", "sugarcane", "sunflower", "tobacco", "urad"],
    "Arunachal Pradesh": ["maize", "rice"],
    "Assam": ["jute", "rice"],
    "Bihar": ["jute", "potato", "rice", "sugarcane", "wheat"],
    "Chhattisgarh": ["maize", "rice"],
    "Delhi": ["maize", "rice", "wheat"],
    "Goa": ["maize", "rice"],
    "Gujarat": ["cotton", "groundnut", "jowar", "maize", "millets", "onion", "potato", "rapeseed", "rice", "sugarcane", "sunflower", "tobacco", "urad", "wheat"],
    "Haryana": ["maize", "rice", "wheat"],
    "Himachal Pradesh": ["maize", "rice", "wheat"],
    "Jharkhand": ["maize", "rice", "wheat"],
    "Karnataka": ["groundnut", "maize", "onion", "potato", "rice", "sugarcane", "sunflower", "tobacco", "wheat"],
    "Kerala": ["maize", "rice"],
    "Madhya Pradesh": ["maize", "rice", "wheat"],
    "Maharashtra": ["cotton", "groundnut", "jowar", "maize", "onion", "rice", "sugarcane", "sunflower", "tobacco", "urad", "wheat"],
    "Manipur": ["maize", "rice"],
    "Meghalaya": ["maize", "rice"],
    "Mizoram": ["maize", "rice"],
    "Nagaland": ["maize", "rice"],
    "Odisha": ["jute", "maize", "rice"],
    "Puducherry": ["maize", "rice"],
    "Punjab": ["barley", "cotton", "groundnut", "maize", "rice", "sugarcane", "sunflower", "wheat"],
    "Rajasthan": ["cotton", "jowar", "rapeseed", "rice", "wheat"],
    "Sikkim": ["maize", "rice"],
    "Tamil Nadu": ["groundnut", "jute", "maize", "onion", "rice", "sugarcane", "sunflower", "tobacco", "urad", "wheat"],
    "Telangana": ["maize", "rice", "wheat"],
    "Tripura": ["jute", "maize", "rice"],
    "Uttar Pradesh": ["barley", "groundnut", "jute", "maize", "onion", "potato", "rice", "sugarcane", "sunflower", "tobacco", "wheat"],
    "Uttarakhand": ["maize", "rice", "wheat"],
    "West Bengal": ["barley", "groundnut", "jute", "maize", "potato", "rice", "sugarcane", "sunflower", "tobacco", "wheat"]
};

// Base Price Reference (Market average per quintal)
const BASE_PRICES = {
    "rice": 2100,
    "wheat": 2450,
    "maize": 2050,
    "cotton": 7150,
    "sugarcane": 335,
    "groundnut": 6700,
    "jute": 5400,
    "potato": 1150,
    "onion": 1750,
    "sunflower": 5200,
    "tobacco": 9500,
    "jowar": 2900,
    "barley": 1900,
    "rapeseed": 5350,
    "millets": 2600,
    "urad": 7400
};

// Major Mandis for each state (Simplified for mapping)
const STATE_MANDIS = {
    "Andhra Pradesh": "Guntur", "Arunachal Pradesh": "Itanagar", "Assam": "Guwahati",
    "Bihar": "Patna", "Chhattisgarh": "Raipur", "Delhi": "Azadpur",
    "Goa": "Panaji", "Gujarat": "Rajkot", "Haryana": "Karnal",
    "Himachal Pradesh": "Shimla", "Jharkhand": "Ranchi", "Karnataka": "Hubli",
    "Kerala": "Kochi", "Madhya Pradesh": "Indore", "Maharashtra": "Nasik",
    "Manipur": "Imphal", "Meghalaya": "Shillong", "Mizoram": "Aizawl",
    "Nagaland": "Kohima", "Odisha": "Bhubaneswar", "Puducherry": "Puducherry",
    "Punjab": "Ludhiana", "Rajasthan": "Jaipur", "Sikkim": "Gangtok",
    "Tamil Nadu": "Chennai", "Telangana": "Warangal", "Tripura": "Agartala",
    "Uttar Pradesh": "Kanpur", "Uttarakhand": "Dehradun", "West Bengal": "Burdwan"
};

const getMarketPrices = () => {
    const prices = [];
    const states = Object.keys(STATE_CROP_MAP);

    states.forEach(state => {
        const crops = STATE_CROP_MAP[state];
        const primaryMandi = STATE_MANDIS[state] || "District Market";

        crops.forEach(crop => {
            const basePrice = BASE_PRICES[crop] || 2000;
            // Add some state-specific and random variance
            const variance = (Math.random() * 200) - 100;
            const trend = Math.random() > 0.6 ? "up" : (Math.random() > 0.4 ? "down" : "stable");

            prices.push({
                crop: crop.charAt(0).toUpperCase() + crop.slice(1),
                state: state,
                market: primaryMandi,
                price: Math.round(basePrice + variance),
                trend: trend,
                lastUpdated: new Date().toISOString()
            });
        });
    });

    return prices;
};

// @route   GET api/prices
// @desc    Get realtime market prices for all supported crops across all states
// @access  Public
router.get('/', async (req, res) => {
    try {
        const Price = require('../models/Price');
        const StateMandi = require('../models/StateMandi');

        let dbPrices = await Price.find();
        let dbMandis = await StateMandi.find();

        if (dbPrices.length === 0) {
            console.log("Seeding Base Prices...");
            const priceSeed = Object.entries(BASE_PRICES).map(([crop, basePrice]) => ({
                crop,
                basePrice
            }));
            await Price.insertMany(priceSeed);
            dbPrices = await Price.find();
        }

        if (dbMandis.length === 0) {
            console.log("Seeding State Mandis...");
            const mandiSeed = Object.entries(STATE_MANDIS).map(([state, primaryMandi]) => ({
                state,
                primaryMandi
            }));
            await StateMandi.insertMany(mandiSeed);
            dbMandis = await StateMandi.find();
        }

        // Generate dynamic prices using database values
        const prices = [];
        const stateMapping = {};
        dbMandis.forEach(m => stateMapping[m.state] = m.primaryMandi);

        const priceMapping = {};
        dbPrices.forEach(p => priceMapping[p.crop] = p.basePrice);

        Object.keys(STATE_CROP_MAP).forEach(state => {
            const crops = STATE_CROP_MAP[state];
            const primaryMandi = stateMapping[state] || "District Market";

            crops.forEach(crop => {
                const basePrice = priceMapping[crop.toLowerCase()] || 2000;
                // Add some state-specific and random variance
                const variance = (Math.random() * 200) - 100;
                const trend = Math.random() > 0.6 ? "up" : (Math.random() > 0.4 ? "down" : "stable");

                prices.push({
                    crop: crop.charAt(0).toUpperCase() + crop.slice(1),
                    state: state,
                    market: primaryMandi,
                    price: Math.round(basePrice + variance),
                    trend: trend,
                    lastUpdated: new Date().toISOString()
                });
            });
        });

        res.json(prices);
    } catch (error) {
        console.error('Error fetching market prices:', error.message);
        res.status(500).json({ message: 'Error fetching market prices' });
    }
});

module.exports = router;
