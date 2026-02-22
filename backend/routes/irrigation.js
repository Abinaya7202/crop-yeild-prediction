const express = require('express');
const router = express.Router();

const CROP_IRRIGATION = {
    rice: {
        totalWater: "1200-1500 mm",
        stages: [
            { stage: "Transplanting", days: "0-15", water: "5-7 cm standing water", frequency: "Continuous", critical: true, tips: "Keep field flooded for easy transplanting" },
            { stage: "Tillering", days: "15-45", water: "2-5 cm standing water", frequency: "Every 2-3 days", critical: true, tips: "Most critical - more tillers = more grain" },
            { stage: "Flowering", days: "45-75", water: "5-7 cm standing water", frequency: "Never let dry", critical: true, tips: "Water stress reduces grain number drastically" },
            { stage: "Grain Filling", days: "75-105", water: "2-3 cm water", frequency: "Every 3-4 days", critical: false, tips: "Maintain moisture for plump grains" },
            { stage: "Maturity", days: "105-120", water: "Drain field", frequency: "No irrigation", critical: false, tips: "Drain 10 days before harvest" }
        ],
        tips: ["Use AWD method - saves 15-30% water", "Level field properly", "DSR with drip saves 20-30% water"],
        seasons: { Kharif: "Use monsoon + supplement if rain gap >7 days", Rabi: "Full irrigation every 5-7 days", Zaid: "Keep 5cm water always, irrigate every 3-4 days" }
    },
    wheat: {
        totalWater: "400-500 mm (4-6 irrigations)",
        stages: [
            { stage: "CRI (Crown Root)", days: "20-25", water: "5-7 cm", frequency: "First irrigation", critical: true, tips: "MOST IMPORTANT - never skip" },
            { stage: "Tillering", days: "40-45", water: "5-6 cm", frequency: "Second irrigation", critical: false, tips: "More tillers = more grain shoots" },
            { stage: "Jointing", days: "60-65", water: "5-6 cm", frequency: "Third irrigation", critical: false, tips: "Stem grows tall - needs strength" },
            { stage: "Flowering", days: "80-85", water: "6-7 cm", frequency: "Fourth irrigation", critical: true, tips: "Second MOST IMPORTANT - grain number" },
            { stage: "Milk Stage", days: "100-105", water: "5-6 cm", frequency: "Fifth irrigation", critical: false, tips: "Grains fill with starch" },
            { stage: "Dough Stage", days: "115-120", water: "4-5 cm", frequency: "Sixth (optional)", critical: false, tips: "Skip if winter rain. Stop 10 days before harvest" }
        ],
        tips: ["Sprinkler saves 30-35% water", "Laser leveling saves 20-25%", "If only 3 irrigations: CRI, Jointing, Flowering"],
        seasons: { Rabi: "Main season. 4-6 irrigations. CRI and Flowering most critical" }
    },
    maize: {
        totalWater: "500-800 mm (5-8 irrigations)",
        stages: [
            { stage: "Germination", days: "0-10", water: "Light", frequency: "After sowing if dry", critical: false, tips: "Uniform germination" },
            { stage: "4-6 Leaf Stage", days: "15-25", water: "5 cm", frequency: "First irrigation", critical: false, tips: "Root establishment" },
            { stage: "Knee High", days: "35-40", water: "6 cm", frequency: "Second irrigation", critical: false, tips: "Rapid growth phase" },
            { stage: "Tasseling", days: "50-55", water: "7 cm", frequency: "Never miss", critical: true, tips: "MOST CRITICAL - 30-40% loss if stressed" },
            { stage: "Silking", days: "55-60", water: "7 cm", frequency: "Continuous moisture", critical: true, tips: "Poor silking = poor cob filling" },
            { stage: "Grain Filling", days: "60-90", water: "6 cm", frequency: "Every 7-10 days", critical: true, tips: "Determines final grain weight" },
            { stage: "Maturity", days: "90-110", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 10-15 days before harvest" }
        ],
        tips: ["Drip saves 40-50% water + 20% yield increase", "Mulch reduces evaporation 30%", "Ridge-furrow: irrigate furrows only"],
        seasons: { Kharif: "2-3 supplemental at flowering", Rabi: "6-8 irrigations", Zaid: "8-10 irrigations every 5-7 days" }
    },
    cotton: {
        totalWater: "700-1300 mm (8-12 irrigations)",
        stages: [
            { stage: "Germination", days: "0-15", water: "Light", frequency: "Pre-sowing + after", critical: false, tips: "Uniform crop stand" },
            { stage: "Seedling", days: "15-30", water: "3-4 cm", frequency: "One if no rain", critical: false, tips: "Don't over-irrigate - causes diseases" },
            { stage: "Square Formation", days: "30-60", water: "5-6 cm", frequency: "Every 12-15 days", critical: false, tips: "Regular moisture needed" },
            { stage: "Flowering & Boll", days: "60-100", water: "7-8 cm", frequency: "Every 10-12 days", critical: true, tips: "MOST CRITICAL - flower/boll shedding" },
            { stage: "Boll Development", days: "100-140", water: "6-7 cm", frequency: "Every 12-15 days", critical: true, tips: "Better fiber quality" },
            { stage: "Boll Opening", days: "140-180", water: "Reduce", frequency: "Stop 15-20 days before", critical: false, tips: "Excess water causes boll rot" }
        ],
        tips: ["Drip best - saves 40-50% water", "Drip with mulch saves 60%", "Critical: 60-120 days flowering to boll"],
        seasons: { Kharif: "Main season. 6-8 supplemental irrigations" }
    },
    potato: {
        totalWater: "500-700 mm (8-12 irrigations)",
        stages: [
            { stage: "Planting", days: "0-7", water: "Light", frequency: "After planting", critical: false, tips: "Helps sprouting" },
            { stage: "Emergence", days: "7-20", water: "3-4 cm", frequency: "Every 5-7 days", critical: false, tips: "Moist but not waterlogged" },
            { stage: "Vegetative", days: "20-40", water: "5-6 cm", frequency: "Every 7-10 days", critical: false, tips: "Foliage growth" },
            { stage: "Tuber Initiation", days: "40-60", water: "6-7 cm", frequency: "Every 5-7 days", critical: true, tips: "CRITICAL - tuber number determined" },
            { stage: "Tuber Bulking", days: "60-90", water: "7-8 cm", frequency: "Every 5-7 days", critical: true, tips: "MOST CRITICAL - never let dry" },
            { stage: "Maturity", days: "90-120", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 10-15 days for skin hardening" }
        ],
        tips: ["Drip best - 40% saving + prevents blight", "Sprinkler saves 30%", "70-80% soil moisture optimal"],
        seasons: { Rabi: "Main (Oct-Feb). 8-10 irrigations", Kharif: "Hills only. 4-5 with monsoon" }
    },
    sugarcane: {
        totalWater: "1800-2500 mm (30-40 irrigations)",
        stages: [
            { stage: "Germination", days: "0-30", water: "Keep moist", frequency: "Every 3-4 days", critical: true, tips: "Never let soil dry" },
            { stage: "Tillering", days: "30-120", water: "7-8 cm", frequency: "Every 7-15 days", critical: true, tips: "MOST CRITICAL - max tillers now" },
            { stage: "Grand Growth", days: "120-270", water: "8-10 cm", frequency: "Every 10-15 days", critical: true, tips: "Cane elongates - max water use" },
            { stage: "Maturity", days: "270-360", water: "Reduce", frequency: "Stop 3-4 weeks before", critical: false, tips: "Stress increases sugar content" }
        ],
        tips: ["Drip with fertigation - saves 40-50% + 20-30% yield ↑", "Ring basin saves 20%", "Alternate furrow saves 30%", "Trash mulching conserves moisture"],
        seasons: { Plant: "35-40 irrigations over 12 months", Ratoon: "25-30 irrigations" }
    },
    groundnut: {
        totalWater: "500-750 mm (5-8 irrigations)",
        stages: [
            { stage: "Sowing", days: "0-10", water: "Light", frequency: "After sowing if dry", critical: false, tips: "Uniform germination" },
            { stage: "Vegetative", days: "10-30", water: "4-5 cm", frequency: "One at 20-25 days", critical: false, tips: "Plant establishment" },
            { stage: "Flowering", days: "30-60", water: "5-6 cm", frequency: "Every 10-12 days", critical: true, tips: "Reduces pegging and pods" },
            { stage: "Pegging & Pods", days: "60-90", water: "6-7 cm", frequency: "Every 10-12 days", critical: true, tips: "MOST CRITICAL for yield" },
            { stage: "Pod Filling", days: "90-120", water: "5-6 cm", frequency: "Every 12-15 days", critical: true, tips: "Kernel size and oil content" },
            { stage: "Maturity", days: "120-140", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 2-3 weeks before for easy digging" }
        ],
        tips: ["Drip saves 40% + prevents diseases", "Sprinkler for Kharif", "Critical: 30-90 days flowering/pegging"],
        seasons: { Kharif: "2-4 supplemental", Rabi: "5-7 irrigations", Zaid: "6-8 irrigations" }
    },
    onion: {
        totalWater: "600-900 mm (15-25 irrigations)",
        stages: [
            { stage: "Transplanting", days: "0-10", water: "Light frequent", frequency: "Every 2-3 days", critical: false, tips: "Seedling establishment" },
            { stage: "Early Vegetative", days: "10-30", water: "2-3 cm", frequency: "Every 5-7 days", critical: false, tips: "Shallow roots - frequent light" },
            { stage: "Vigorous Growth", days: "30-60", water: "4-5 cm", frequency: "Every 7-10 days", critical: false, tips: "Rapid leaf growth" },
            { stage: "Bulb Initiation", days: "60-90", water: "5-6 cm", frequency: "Every 7-10 days", critical: true, tips: "Bulbs start forming" },
            { stage: "Bulb Enlargement", days: "90-120", water: "5-6 cm", frequency: "Every 7-10 days", critical: true, tips: "MOST CRITICAL - determines size" },
            { stage: "Maturity", days: "120-150", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 10-15 days for better storage" }
        ],
        tips: ["Drip best - saves 40-50%", "Avoid over-irrigation - causes rot", "Critical: 60-120 days bulb growth"],
        seasons: { Kharif: "15-20 irrigations", Rabi: "20-25 irrigations", "Late Kharif": "18-22 irrigations" }
    },
    jute: {
        totalWater: "900-1200 mm",
        stages: [
            { stage: "Germination", days: "0-15", water: "Keep moist", frequency: "Every 3-4 days if no rain", critical: false, tips: "Crucial for germination" },
            { stage: "Early Growth", days: "15-45", water: "Moderate", frequency: "If rain gap >7 days", critical: false, tips: "Plant establishes" },
            { stage: "Vegetative", days: "45-90", water: "High requirement", frequency: "Every 7-10 days if no rain", critical: true, tips: "Fiber quality depends on this - keep vigorous" },
            { stage: "Flowering", days: "90-120", water: "Moderate", frequency: "Reduce gradually", critical: false, tips: "Stop 10 days before harvest" }
        ],
        tips: ["Mainly rainfed - 2-4 supplemental in gaps", "Critical: 45-90 days fiber formation", "Good drainage equally important"],
        seasons: { Kharif: "Monsoon rainfed. 2-4 supplemental if long dry spells" }
    },
    tobacco: {
        totalWater: "600-800 mm (12-18 irrigations)",
        stages: [
            { stage: "Nursery", days: "0-45", water: "Light frequent", frequency: "Daily", critical: true, tips: "Keep nursery continuously moist" },
            { stage: "Establishment", days: "0-15 after transplant", water: "Frequent light", frequency: "Every 3-4 days", critical: false, tips: "Seedling establishment" },
            { stage: "Vegetative", days: "15-50", water: "5-6 cm", frequency: "Every 7-10 days", critical: true, tips: "Leaf quality depends on uniform growth" },
            { stage: "Flowering", days: "50-80", water: "5 cm", frequency: "Every 10-12 days", critical: false, tips: "Topping done in commercial crop" },
            { stage: "Maturity", days: "80-120", water: "Reduce", frequency: "Every 12-15 days", critical: false, tips: "Stop 15 days before for better curing" }
        ],
        tips: ["Drip ideal - saves water + prevents leaf diseases", "Ridge-furrow for flood", "Critical: 15-50 days vegetative"],
        seasons: { Rabi: "Main season. 15-18 irrigations at 7-10 days" }
    },
    sunflower: {
        totalWater: "600-800 mm (6-10 irrigations)",
        stages: [
            { stage: "Germination", days: "0-10", water: "Light", frequency: "After sowing", critical: false, tips: "Uniform germination" },
            { stage: "Vegetative", days: "10-35", water: "5 cm", frequency: "2-3 times at 10-12 days", critical: false, tips: "Rapid growth" },
            { stage: "Bud-Flowering", days: "35-60", water: "6-7 cm", frequency: "Every 7-10 days", critical: true, tips: "MOST CRITICAL - seed number" },
            { stage: "Seed Filling", days: "60-90", water: "5-6 cm", frequency: "Every 10-12 days", critical: true, tips: "Seed size and oil content" },
            { stage: "Maturity", days: "90-110", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 10-15 days before harvest" }
        ],
        tips: ["Drip saves 40%", "Critical: Flowering (35-60) and filling (60-90)", "Deep rooted - tolerates short dry spells"],
        seasons: { Kharif: "3-5 supplemental", Rabi: "8-10 irrigations", Zaid: "10-12 irrigations" }
    },
    jowar: {
        totalWater: "450-650 mm (3-6 irrigations)",
        stages: [
            { stage: "Germination", days: "0-12", water: "Light if dry", frequency: "After sowing", critical: false, tips: "Good crop stand" },
            { stage: "Vegetative", days: "12-45", water: "5 cm", frequency: "One at 30 days", critical: false, tips: "Tillering and establishment" },
            { stage: "Flowering", days: "45-65", water: "6 cm", frequency: "Never miss", critical: true, tips: "MOST CRITICAL - determines grain number" },
            { stage: "Grain Filling", days: "65-90", water: "5-6 cm", frequency: "Every 12-15 days", critical: true, tips: "Grain size and weight" },
            { stage: "Maturity", days: "90-120", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 10 days before" }
        ],
        tips: ["Drought tolerant - less water than other cereals", "Critical: Flowering (45-65) and filling", "Deep rooted - extracts lower soil water"],
        seasons: { Kharif: "Rainfed. 2-3 supplemental", Rabi: "5-6 irrigations" }
    },
    urad: {
        totalWater: "350-450 mm (2-4 irrigations)",
        stages: [
            { stage: "Germination", days: "0-7", water: "Light if dry", frequency: "After sowing", critical: false, tips: "Uniform germination" },
            { stage: "Vegetative", days: "7-30", water: "Rainfed", frequency: "One if long dry spell", critical: false, tips: "Tolerates some stress" },
            { stage: "Flowering", days: "30-50", water: "5 cm", frequency: "One irrigation", critical: true, tips: "MOST CRITICAL - flower drop reduced" },
            { stage: "Pod Development", days: "50-70", water: "5 cm", frequency: "One if no rain", critical: true, tips: "Seeds per pod determined" },
            { stage: "Maturity", days: "70-90", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 10 days for pod drying" }
        ],
        tips: ["Short duration (70-90 days)", "Most critical: Flowering (30-50 days)", "Suitable for low rainfall areas"],
        seasons: { Kharif: "Rainfed. 1-2 critical irrigations", Zaid: "3-4 irrigations" }
    },
    millets: {
        totalWater: "350-500 mm (2-4 irrigations)",
        stages: [
            { stage: "Germination", days: "0-10", water: "Light", frequency: "After sowing if dry", critical: false, tips: "Uniform germination" },
            { stage: "Vegetative", days: "10-35", water: "Minimal", frequency: "One if long dry spell", critical: false, tips: "Very drought tolerant" },
            { stage: "Flowering", days: "35-55", water: "5 cm", frequency: "One if no rain", critical: true, tips: "MOST CRITICAL - grain number" },
            { stage: "Grain Filling", days: "55-75", water: "4-5 cm", frequency: "One if needed", critical: true, tips: "Grain size determined" },
            { stage: "Maturity", days: "75-95", water: "No", frequency: "Stop", critical: false, tips: "Allow to mature" }
        ],
        tips: ["MOST drought-tolerant cereal", "Needs least water among cereals", "Grows in 300-400 mm rainfall", "Ideal for dryland"],
        seasons: { Kharif: "Rainfed. Extremely hardy. 1-2 irrigations if severe drought" }
    },
    barley: {
        totalWater: "400-500 mm (4-6 irrigations)",
        stages: [
            { stage: "CRI", days: "20-25", water: "5-6 cm", frequency: "First irrigation", critical: true, tips: "Most critical - good tillering" },
            { stage: "Tillering", days: "40-45", water: "5 cm", frequency: "Second irrigation", critical: false, tips: "More tillers" },
            { stage: "Jointing", days: "60-65", water: "5-6 cm", frequency: "Third irrigation", critical: false, tips: "Stem elongation" },
            { stage: "Flowering/Ear", days: "75-80", water: "6 cm", frequency: "Fourth irrigation", critical: true, tips: "Grain number per ear" },
            { stage: "Grain Filling", days: "95-100", water: "5 cm", frequency: "Fifth irrigation", critical: false, tips: "Grain weight and quality" },
            { stage: "Maturity", days: "110-120", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 10 days before" }
        ],
        tips: ["More drought-tolerant than wheat - 20-30% less water", "Critical: CRI (20-25) and Flowering (75-80)", "Sprinkler saves 25-30%"],
        seasons: { Rabi: "Main season. 4-6 irrigations" }
    },
    rapeseed: {
        totalWater: "300-400 mm (3-5 irrigations)",
        stages: [
            { stage: "Germination", days: "0-10", water: "Light", frequency: "After sowing if needed", critical: false, tips: "Uniform germination" },
            { stage: "Vegetative", days: "10-40", water: "4-5 cm", frequency: "One at 30-35 days", critical: false, tips: "Branching and canopy" },
            { stage: "Flowering", days: "40-70", water: "5-6 cm", frequency: "2 irrigations at 15-day interval", critical: true, tips: "MOST CRITICAL - pod number" },
            { stage: "Pod Development", days: "70-100", water: "5 cm", frequency: "One irrigation", critical: true, tips: "Seeds per pod" },
            { stage: "Maturity", days: "100-140", water: "Stop", frequency: "No irrigation", critical: false, tips: "Stop 15 days before" }
        ],
        tips: ["Relatively drought-tolerant oilseed", "Critical: Flowering (40-70 days)", "Deep rooted - tolerates stress", "Sprinkler saves 25-30%"],
        seasons: { Rabi: "Main season. 4-5 irrigations in North India" }
    }
};

const IRRIGATION_METHODS = {
    flood: { name: "Flood (Traditional)", efficiency: "40-50%", cost: "₹5,000-10,000/acre", pros: "Low cost, Simple", cons: "50-60% water waste", bestFor: "Rice, Wheat (small farms)" },
    furrow: { name: "Ridge & Furrow", efficiency: "60-65%", cost: "₹3,000-5,000/acre", pros: "20-25% saving, Low cost", cons: "Labor intensive initially", bestFor: "Cotton, Sugarcane, Potato" },
    sprinkler: { name: "Sprinkler", efficiency: "70-75%", cost: "₹35,000-50,000/acre", pros: "30-40% saving, All soils", cons: "High investment, Needs power", bestFor: "Wheat, Maize, Cotton, Groundnut" },
    drip: { name: "Drip (Best)", efficiency: "90-95%", cost: "₹50,000-80,000/acre (40-50% subsidy)", pros: "40-60% saving, 20-40% yield ↑", cons: "Highest cost, Needs maintenance", bestFor: "Cotton, Sugarcane, Vegetables, Groundnut" }
};

const Irrigation = require('../models/Irrigation');

// Seed function to migrate hardcoded data to DB if empty
const seedIrrigationData = async () => {
    try {
        const count = await Irrigation.countDocuments();
        if (count === 0) {
            console.log('Seeding Irrigation data to MongoDB...');
            const seedData = Object.entries(CROP_IRRIGATION).map(([crop, data]) => ({
                crop,
                ...data
            }));
            await Irrigation.insertMany(seedData);
            console.log('Irrigation data seeded successfully.');
        }
    } catch (err) {
        console.error('Error seeding irrigation data:', err.message);
    }
};

seedIrrigationData();

router.get('/data', async (req, res) => {
    try {
        const dbIrrigation = await Irrigation.find();

        // Convert array back to the expected object format for the frontend
        const irrigationData = {};
        dbIrrigation.forEach(item => {
            const { crop, _id, __v, createdAt, ...rest } = item.toObject();
            irrigationData[crop] = rest;
        });

        res.json({
            irrigationData,
            methods: IRRIGATION_METHODS
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
