const express = require('express');
const router = express.Router();

const FERTILIZER_DATA = {
    rice: {
        npk: "120:60:60",
        basal: { urea: "26 kg", dap: "130 kg", mop: "100 kg", perAcre: true },
        topDressing: [
            { stage: "Tillering (20-25 days)", fertilizer: "Urea 52 kg/acre", tip: "Apply after first weeding" },
            { stage: "Panicle Initiation (40-45 days)", fertilizer: "Urea 52 kg/acre", tip: "Before flowering" }
        ],
        organic: "10 tons FYM/acre before planting + Azospirillum 2 kg/acre",
        micronutrients: "Zinc Sulphate 10 kg/acre (if deficient)",
        tips: [
            "Apply basal dose at transplanting",
            "Top dress when soil has moisture",
            "Use neem-coated urea to reduce loss",
            "Apply zinc if leaves show yellowing"
        ],
        soilSpecific: {
            alluvial: "Standard NPK. Add 10 kg ZnSO4 if needed",
            black: "Reduce N by 10%. Add micronutrients",
            red: "Increase K by 20%. Add lime if acidic",
            laterite: "Increase all NPK by 15%. Add lime"
        }
    },
    wheat: {
        npk: "120:60:40",
        basal: { urea: "65 kg", dap: "130 kg", mop: "67 kg", perAcre: true },
        topDressing: [
            { stage: "CRI Stage (20-25 days)", fertilizer: "Urea 65 kg/acre", tip: "MOST CRITICAL - with first irrigation" },
            { stage: "Late Tillering (40-45 days)", fertilizer: "Urea 43 kg/acre (optional)", tip: "If crop looks weak" }
        ],
        organic: "8-10 tons FYM/acre + Azotobacter 2 kg/acre",
        micronutrients: "Zinc Sulphate 10 kg/acre (basal)",
        tips: [
            "Mix all basal fertilizers and apply at sowing",
            "CRI top dressing is MOST important",
            "Don't skip zinc - increases yield 15-20%",
            "Avoid late N application - causes lodging"
        ],
        soilSpecific: {
            alluvial: "Standard dose. Zinc must",
            black: "Reduce N to 100 kg. Add zinc",
            red: "Add lime if pH < 6. Increase K",
            desert: "Increase all NPK by 20%"
        }
    },
    maize: {
        npk: "120:60:60",
        basal: { urea: "44 kg", dap: "130 kg", mop: "100 kg", perAcre: true },
        topDressing: [
            { stage: "Knee-high (25-30 days)", fertilizer: "Urea 44 kg/acre", tip: "Before earthing up" },
            { stage: "Tasseling (45-50 days)", fertilizer: "Urea 65 kg/acre", tip: "CRITICAL for cob formation" }
        ],
        organic: "10 tons FYM/acre + Azospirillum 2 kg/acre",
        micronutrients: "Zinc Sulphate 10 kg/acre + Boron 2 kg/acre",
        tips: [
            "Maize is heavy feeder - don't reduce fertilizer",
            "Apply fertilizer 5-7 cm away from plant",
            "Tasseling stage top dressing is critical",
            "Use sulphur-coated urea for better efficiency"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Add 5 kg sulphur/acre",
            red: "Increase K to 80 kg. Add lime if acidic",
            laterite: "Increase NPK by 20%"
        }
    },
    cotton: {
        npk: "100:50:50",
        basal: { urea: "22 kg", dap: "110 kg", mop: "83 kg", perAcre: true },
        topDressing: [
            { stage: "Square Formation (30-35 days)", fertilizer: "Urea 65 kg/acre", tip: "Before flowering" },
            { stage: "Peak Flowering (60-65 days)", fertilizer: "Urea 65 kg/acre", tip: "Reduce boll shedding" },
            { stage: "Boll Development (90 days)", fertilizer: "DAP 20 kg/acre (if needed)", tip: "For better fiber" }
        ],
        organic: "8 tons FYM/acre + Azotobacter 2 kg/acre",
        micronutrients: "Zinc 10 kg + Boron 2 kg + Sulphur 20 kg/acre",
        tips: [
            "Split nitrogen in 3-4 doses",
            "Don't over-apply N - causes excessive vegetative growth",
            "Boron is critical - prevents boll shedding",
            "Foliar spray of 19:19:19 at flowering"
        ],
        soilSpecific: {
            black: "Reduce N by 20%. Cotton does well",
            alluvial: "Standard dose",
            red: "Increase K. Add gypsum 200 kg/acre"
        }
    },
    potato: {
        npk: "150:75:100",
        basal: { urea: "75 kg", dap: "163 kg", mop: "167 kg", perAcre: true },
        topDressing: [
            { stage: "Earthing Up (25-30 days)", fertilizer: "Urea 100 kg/acre + MOP 50 kg/acre", tip: "Very important for tuber formation" }
        ],
        organic: "15 tons FYM/acre (well decomposed)",
        micronutrients: "Boron 2 kg + Sulphur 30 kg/acre",
        tips: [
            "Potato is HEAVY feeder - don't compromise",
            "Well-rotted FYM only - fresh causes scab",
            "Potassium is critical for tuber quality",
            "Spray 1% KNO3 at tuber bulking"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            red: "Add lime. Increase K by 30%",
            laterite: "Increase all NPK by 25%"
        }
    },
    sugarcane: {
        npk: "200:80:80",
        basal: { urea: "87 kg", dap: "174 kg", mop: "133 kg", perAcre: true },
        topDressing: [
            { stage: "Tillering (45 days)", fertilizer: "Urea 130 kg/acre", tip: "For maximum tillers" },
            { stage: "Grand Growth (90 days)", fertilizer: "Urea 130 kg/acre + MOP 67 kg/acre", tip: "Cane elongation phase" },
            { stage: "Pre-harvest (240 days)", fertilizer: "Stop N. Apply K only", tip: "Increases sugar content" }
        ],
        organic: "12-15 tons FYM/acre or press mud 5 tons/acre",
        micronutrients: "Zinc 10 kg + Iron 10 kg + Sulphur 40 kg/acre",
        tips: [
            "Split nitrogen in 3-4 doses",
            "Use slow-release fertilizers",
            "Stop nitrogen 60 days before harvest",
            "Trash mulching saves 20-30% fertilizer"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Reduce N by 15%",
            red: "Increase K. Add lime if pH < 6"
        }
    },
    groundnut: {
        npk: "20:40:40 + Gypsum 200 kg",
        basal: { urea: "9 kg", ssp: "250 kg", mop: "67 kg", gypsum: "200 kg", perAcre: true },
        topDressing: [
            { stage: "Flowering (30-35 days)", fertilizer: "Gypsum 100 kg/acre", tip: "Essential for pod filling" }
        ],
        organic: "5 tons FYM/acre + Rhizobium culture",
        micronutrients: "Sulphur (via gypsum) + Boron 1 kg/acre",
        tips: [
            "Groundnut needs LESS nitrogen (legume)",
            "Gypsum is MUST - provides calcium & sulphur",
            "Use Rhizobium for nitrogen fixation",
            "Sulphur increases oil content by 2-3%"
        ],
        soilSpecific: {
            alluvial: "Standard dose + gypsum",
            red: "Gypsum 300 kg. Add lime",
            black: "Reduce all by 20%. Gypsum 150 kg"
        }
    },
    onion: {
        npk: "100:50:50",
        basal: { urea: "22 kg", dap: "110 kg", mop: "83 kg", perAcre: true },
        topDressing: [
            { stage: "30 days", fertilizer: "Urea 65 kg/acre", tip: "Vegetative growth" },
            { stage: "45 days", fertilizer: "Urea 65 kg/acre + MOP 42 kg/acre", tip: "Before bulb formation" }
        ],
        organic: "10 tons well-decomposed FYM/acre",
        micronutrients: "Sulphur 20 kg + Boron 1 kg/acre",
        tips: [
            "Onion needs sulphur - improves pungency",
            "Split N in 3 doses",
            "Stop fertilizer 20 days before harvest",
            "Potassium ensures better storage shelf life"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Add sulphur 30 kg",
            red: "Increase K. Add lime"
        }
    },
    jute: {
        npk: "60:30:30",
        basal: { urea: "26 kg", dap: "65 kg", mop: "50 kg", perAcre: true },
        topDressing: [
            { stage: "30 days after sowing", fertilizer: "Urea 44 kg/acre", tip: "For fiber growth" },
            { stage: "60 days after sowing", fertilizer: "Urea 22 kg/acre", tip: "Final dose before flowering" }
        ],
        organic: "5-7 tons FYM/acre + Azotobacter 2 kg/acre",
        micronutrients: "Zinc Sulphate 10 kg + Sulphur 20 kg/acre",
        tips: [
            "Split nitrogen in 3 doses for better fiber",
            "Avoid excess N - reduces fiber quality",
            "Apply fertilizer after rain or irrigation",
            "Sulphur improves fiber strength"
        ],
        soilSpecific: {
            alluvial: "Standard dose. Good for jute",
            black: "Reduce N by 20%. Add sulphur",
            red: "Increase K. Add lime if acidic",
            laterite: "Increase NPK by 15%"
        }
    },
    tobacco: {
        npk: "80:40:60",
        basal: { urea: "35 kg", dap: "87 kg", mop: "100 kg", perAcre: true },
        topDressing: [
            { stage: "20 days after transplant", fertilizer: "Urea 35 kg/acre", tip: "Leaf development" },
            { stage: "40 days after transplant", fertilizer: "Urea 22 kg/acre + MOP 25 kg/acre", tip: "Leaf quality" }
        ],
        organic: "8 tons well-decomposed FYM/acre",
        micronutrients: "Zinc 5 kg + Boron 2 kg + Sulphur 25 kg/acre",
        tips: [
            "Potassium critical for leaf burning quality",
            "Stop nitrogen 30 days before harvest",
            "Chlorine damages quality - avoid KCl",
            "Use K2SO4 instead of MOP for better quality"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Reduce N by 10%. Increase K",
            red: "Add lime. Increase all NPK by 15%",
            laterite: "Increase NPK by 20%"
        }
    },
    sunflower: {
        npk: "60:60:40",
        basal: { urea: "26 kg", dap: "130 kg", mop: "67 kg", perAcre: true },
        topDressing: [
            { stage: "30-35 days (Before flowering)", fertilizer: "Urea 44 kg/acre", tip: "Critical for head formation" },
            { stage: "50-55 days (Flowering)", fertilizer: "Urea 22 kg/acre", tip: "Seed filling stage" }
        ],
        organic: "7 tons FYM/acre + Azotobacter 2 kg/acre",
        micronutrients: "Boron 2 kg + Sulphur 20 kg/acre (critical)",
        tips: [
            "Boron is CRITICAL - prevents hollow stem",
            "Sulphur increases oil content by 3-4%",
            "Apply boron at bud stage as foliar spray",
            "Deep-rooted - responds well to basal P"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Add boron 3 kg. Reduce N",
            red: "Increase K. Add lime if pH < 6",
            desert: "Increase all NPK by 20%"
        }
    },
    jowar: {
        npk: "80:40:40",
        basal: { urea: "35 kg", dap: "87 kg", mop: "67 kg", perAcre: true },
        topDressing: [
            { stage: "25-30 days", fertilizer: "Urea 35 kg/acre", tip: "Knee-high stage" },
            { stage: "45-50 days (Flowering)", fertilizer: "Urea 22 kg/acre", tip: "Grain formation" }
        ],
        organic: "5-6 tons FYM/acre + Azospirillum 2 kg/acre",
        micronutrients: "Zinc Sulphate 10 kg/acre",
        tips: [
            "Drought-tolerant - needs less water",
            "Apply zinc for better tillering",
            "Split nitrogen in 2-3 doses",
            "Avoid excess N in rainfed conditions"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Excellent for jowar. Standard dose",
            red: "Increase K by 20%. Add lime",
            desert: "Increase N by 15%"
        }
    },
    urad: {
        npk: "20:40:20 + Rhizobium",
        basal: { urea: "9 kg", dap: "87 kg", mop: "33 kg", perAcre: true },
        topDressing: [
            { stage: "Flowering (25-30 days)", fertilizer: "DAP 20 kg/acre (foliar)", tip: "Reduces flower drop" }
        ],
        organic: "4-5 tons FYM/acre + Rhizobium + PSB",
        micronutrients: "Sulphur 15 kg + Molybdenum 0.5 kg/acre",
        tips: [
            "Legume - needs LESS nitrogen",
            "MUST use Rhizobium seed treatment",
            "Molybdenum critical for N-fixation",
            "Spray DAP 2% at flowering to prevent drop"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Reduce all by 20%. Good soil",
            red: "Add lime. Increase P",
            laterite: "Increase P by 30%"
        }
    },
    millets: {
        npk: "50:25:25",
        basal: { urea: "22 kg", dap: "54 kg", mop: "42 kg", perAcre: true },
        topDressing: [
            { stage: "20-25 days", fertilizer: "Urea 22 kg/acre", tip: "Tillering stage" },
            { stage: "Flowering (optional)", fertilizer: "Urea 10 kg/acre", tip: "If crop looks weak" }
        ],
        organic: "4-5 tons FYM/acre",
        micronutrients: "Zinc Sulphate 10 kg/acre",
        tips: [
            "Most drought-tolerant - needs least fertilizer",
            "Excessive N not needed",
            "Grows well in marginal soils",
            "Organic farming ideal for millets"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Reduce by 20%",
            red: "Standard dose sufficient",
            desert: "Ideal crop. Standard dose"
        }
    },
    barley: {
        npk: "60:30:30",
        basal: { urea: "26 kg", dap: "65 kg", mop: "50 kg", perAcre: true },
        topDressing: [
            { stage: "CRI (20-25 days)", fertilizer: "Urea 44 kg/acre", tip: "Most critical stage" },
            { stage: "Flowering (optional)", fertilizer: "Urea 22 kg/acre", tip: "If crop weak" }
        ],
        organic: "6-8 tons FYM/acre",
        micronutrients: "Zinc Sulphate 10 kg/acre",
        tips: [
            "More drought-tolerant than wheat",
            "Needs 20-30% less fertilizer than wheat",
            "CRI stage most critical",
            "Suitable for saline-alkali soils"
        ],
        soilSpecific: {
            alluvial: "Standard dose",
            black: "Reduce N by 15%",
            desert: "Good crop. Standard dose",
            mountain: "Standard dose"
        }
    },
    rapeseed: {
        npk: "60:30:30",
        basal: { urea: "26 kg", dap: "65 kg", mop: "50 kg", perAcre: true },
        topDressing: [
            { stage: "30 days (Rosette stage)", fertilizer: "Urea 35 kg/acre", tip: "Branching stage" },
            { stage: "50 days (Flowering)", fertilizer: "Urea 22 kg/acre", tip: "Pod formation" }
        ],
        organic: "6 tons FYM/acre + Azotobacter",
        micronutrients: "Sulphur 20 kg + Boron 1 kg/acre (critical)",
        tips: [
            "Sulphur CRITICAL - increases oil 3-5%",
            "Boron prevents flower/pod drop",
            "Split nitrogen in 2-3 doses",
            "Apply boron at flowering as foliar spray"
        ],
        soilSpecific: {
            alluvial: "Standard dose + sulphur",
            black: "Reduce N. Add sulphur 25 kg",
            red: "Add lime. Increase sulphur",
            mountain: "Standard dose"
        }
    }
};

const Fertilizer = require('../models/Fertilizer');

const SOIL_TYPES = ["alluvial", "black", "red", "laterite", "desert", "mountain"];

// Seed function to migrate hardcoded data to DB if empty
const seedFertilizerData = async () => {
    try {
        const count = await Fertilizer.countDocuments();
        if (count === 0) {
            const seedData = Object.entries(FERTILIZER_DATA).map(([crop, data]) => ({
                crop,
                ...data
            }));
            await Fertilizer.insertMany(seedData);
        }
    } catch (err) {
        console.error('Error seeding fertilizer data:', err.message);
    }
};

seedFertilizerData();

const { logActivity } = require('../utils/activityLogger');
const auth = require('../middleware/auth');

router.get('/data', async (req, res) => {
    try {
        const dbFertilizers = await Fertilizer.find();
        const fertilizerData = {};
        dbFertilizers.forEach(item => {
            const { crop, ...rest } = item.toObject();
            fertilizerData[crop] = rest;
        });

        // Log activity if user is authenticated
        const token = req.header('x-auth-token');
        if (token) {
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                await logActivity(
                    decoded.user.id,
                    'fertilizer',
                    'viewed',
                    'Viewed fertilizer recommendations'
                );
            } catch (err) {
                // Silently fail - don't break the main functionality
            }
        }

        res.json({ fertilizerData, soilTypes: SOIL_TYPES });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
