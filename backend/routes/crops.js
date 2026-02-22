const express = require('express');
const router = express.Router();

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
    "Jammu and Kashmir": ["maize", "rice", "wheat"],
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

const CROP_INFO = {
    "rice": { emoji: "🍚", color: "#fef3c7", desc: "Staple food crop, best in monsoon season" },
    "wheat": { emoji: "🌾", color: "#fef3c7", desc: "Winter crop, high nutrition value" },
    "maize": { emoji: "🌽", color: "#fef9c3", desc: "Versatile crop for food and fodder" },
    "cotton": { emoji: "☁️", color: "#f0f9ff", desc: "Cash crop for textile industry" },
    "sugarcane": { emoji: "🎋", color: "#dcfce7", desc: "High water requirement, tropical crop" },
    "groundnut": { emoji: "🥜", color: "#fed7aa", desc: "Oil seed crop, drought resistant" },
    "jute": { emoji: "🧵", color: "#fef3c7", desc: "Fiber crop for packaging materials" },
    "potato": { emoji: "🥔", color: "#fef3c7", desc: "Vegetable crop, cool season" },
    "onion": { emoji: "🧅", color: "#fce7f3", desc: "Essential vegetable, year-round demand" },
    "sunflower": { emoji: "🌻", color: "#fef3c7", desc: "Oil seed crop, ornamental value" },
    "tobacco": { emoji: "🍃", color: "#dcfce7", desc: "Commercial crop for cigarette industry" },
    "jowar": { emoji: "🌾", color: "#fed7aa", desc: "Drought tolerant, nutritious grain" },
    "barley": { emoji: "🌾", color: "#e0e7ff", desc: "Cereal grain, malt production" },
    "rapeseed": { emoji: "🌼", color: "#fef9c3", desc: "Oil seed crop, winter season" },
    "millets": { emoji: "🌾", color: "#fce7f3", desc: "Nutritious, drought resistant grains" },
    "urad": { emoji: "🫘", color: "#ddd6fe", desc: "Pulse crop, protein rich" }
};

router.get('/', async (req, res) => {
    try {
        const Crop = require('../models/Crop');
        const StateMapping = require('../models/StateMapping');

        let dbCrops = await Crop.find();
        let dbMappings = await StateMapping.find();

        if (dbCrops.length === 0) {
            console.log("Seeding Crop Metadata...");
            const cropSeed = Object.entries(CROP_INFO).map(([name, info]) => ({
                name,
                ...info
            }));
            await Crop.insertMany(cropSeed);
            dbCrops = await Crop.find();
        }

        if (dbMappings.length === 0) {
            console.log("Seeding State-Crop Mappings...");
            const mappingSeed = Object.entries(STATE_CROP_MAP).map(([state, crops]) => ({
                state,
                crops
            }));
            await StateMapping.insertMany(mappingSeed);
            dbMappings = await StateMapping.find();
        }

        // Convert back to format frontend expects
        const cropInfo = {};
        dbCrops.forEach(c => {
            cropInfo[c.name] = { emoji: c.emoji, color: c.color, desc: c.desc };
        });

        const stateCropMap = {};
        dbMappings.forEach(m => {
            stateCropMap[m.state] = m.crops;
        });

        res.json({
            stateCropMap,
            cropInfo
        });
    } catch (err) {
        console.error("Error in crops data route:", err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

module.exports = router;
