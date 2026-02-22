const express = require('express');
const router = express.Router();

const CROP_DISEASES = {
    rice: [
        {
            name: "Blast",
            pathogen: "Magnaporthe oryzae",
            type: "Fungal",
            severity: "High",
            possibility: "Very High in humid conditions",
            riskLevel: "Critical",
            symptoms: ["Spindle-shaped lesions on leaves", "Diamond-shaped spots with gray centers", "Neck rot causing grain loss", "Leaf death and yield reduction"],
            prevention: ["Use resistant varieties like Pusa Basmati 1509", "Avoid excessive nitrogen fertilization", "Maintain proper plant spacing (15×20 cm)", "Apply Tricyclazole 75% WP @ 0.6 g/L"],
            tempRange: "20-30°C",
            humidityRange: ">90%"
        },
        {
            name: "Bacterial Leaf Blight",
            pathogen: "Xanthomonas oryzae",
            type: "Bacterial",
            severity: "High",
            possibility: "High during monsoon",
            riskLevel: "High",
            symptoms: ["Water-soaked lesions on leaf tips", "Yellow to white leaf margins", "Wilting of seedlings", "Kresek (complete wilting)"],
            prevention: ["Use certified disease-free seeds", "Avoid injury to plants during cultivation", "Apply Copper Oxychloride 50% WP @ 3 g/L", "Remove and destroy infected plants"],
            tempRange: "25-34°C",
            humidityRange: ">70%"
        },
        {
            name: "Sheath Blight",
            pathogen: "Rhizoctonia solani",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium to High",
            riskLevel: "Moderate",
            symptoms: ["Oval or elliptical lesions on leaf sheath", "Greenish-gray spots with brown margins", "Lodging in severe cases", "Reduced grain filling"],
            prevention: ["Balanced fertilization (avoid excess nitrogen)", "Maintain proper water management", "Apply Validamycin 3% L @ 2.5 ml/L", "Remove infected stubbles after harvest"],
            tempRange: "28-32°C",
            humidityRange: ">95%"
        },
        {
            name: "Brown Spot",
            pathogen: "Bipolaris oryzae",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["Circular brown spots with yellow halo", "Spots on leaves, leaf sheaths and grains", "Poor seedling growth", "Discolored and shriveled grains"],
            prevention: ["Ensure adequate fertilization (potassium)", "Seed treatment with Carbendazim @ 2 g/kg", "Foliar spray of Mancozeb 75% WP @ 2 g/L", "Improve soil health with organic matter"],
            tempRange: "25-30°C",
            humidityRange: ">80%"
        }
    ],
    wheat: [
        {
            name: "Yellow Rust",
            pathogen: "Puccinia striiformis",
            type: "Fungal",
            severity: "High",
            possibility: "Very High in cool conditions",
            riskLevel: "Critical",
            symptoms: ["Yellow-orange pustules in stripes on leaves", "Reduced photosynthesis", "Premature leaf drying", "Severe yield loss (up to 40%)"],
            prevention: ["Grow resistant varieties (HD 3086, PBW 343)", "Early sowing to avoid peak infection period", "Spray Propiconazole 25% EC @ 1 ml/L", "Remove volunteer wheat plants"],
            tempRange: "10-20°C",
            humidityRange: ">70%"
        },
        {
            name: "Brown Rust",
            pathogen: "Puccinia triticina",
            type: "Fungal",
            severity: "High",
            possibility: "High",
            riskLevel: "High",
            symptoms: ["Orange-brown pustules scattered on leaves", "Reduced photosynthesis", "Premature leaf senescence", "Yield loss 20-30%"],
            prevention: ["Grow resistant varieties (HD 2967)", "Spray Propiconazole 25% EC @ 1 ml/L", "Remove alternate hosts", "Timely irrigation"],
            tempRange: "15-25°C",
            humidityRange: ">70%"
        },
        {
            name: "Powdery Mildew",
            pathogen: "Blumeria graminis",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["White powdery growth on leaves and stems", "Yellowing of affected leaves", "Stunted plant growth", "Reduced grain quality"],
            prevention: ["Avoid dense sowing", "Balanced nitrogen application", "Spray Sulfex 80% WP @ 3 g/L", "Ensure good air circulation"],
            tempRange: "15-22°C",
            humidityRange: "60-80%"
        },
        {
            name: "Karnal Bunt",
            pathogen: "Tilletia indica",
            type: "Fungal",
            severity: "High",
            possibility: "Low to Medium",
            riskLevel: "High",
            symptoms: ["Fishy or foul odor from infected grain", "Black powdery spores in kernels", "Partial grain conversion to black mass", "Export quality rejection"],
            prevention: ["Use disease-free certified seeds", "Seed treatment with Vitavax Power @ 2.5 g/kg", "Spray Propiconazole at boot leaf stage", "Follow quarantine measures strictly"],
            tempRange: "18-22°C",
            humidityRange: ">70%"
        }
    ],
    maize: [
        {
            name: "Turcicum Leaf Blight",
            pathogen: "Exserohilum turcicum",
            type: "Fungal",
            severity: "High",
            possibility: "High in wet weather",
            riskLevel: "High",
            symptoms: ["Long elliptical tan lesions (2.5-15 cm)", "Lesions develop on lower leaves first", "Entire leaf can be killed", "Yield loss up to 50%"],
            prevention: ["Plant resistant hybrids", "Crop rotation with non-host crops", "Apply Mancozeb 75% WP @ 2.5 g/L", "Remove and destroy crop residues"],
            tempRange: "20-25°C",
            humidityRange: ">90%"
        },
        {
            name: "Common Rust",
            pathogen: "Puccinia sorghi",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["Circular to elongate brown pustules", "Pustules on both leaf surfaces", "Premature leaf death", "Reduced photosynthetic area"],
            prevention: ["Use resistant hybrids", "Early sowing", "Spray Propiconazole 25% EC @ 1 ml/L", "Balanced fertilization"],
            tempRange: "16-23°C",
            humidityRange: ">70%"
        }
    ],
    cotton: [
        {
            name: "Bacterial Blight",
            pathogen: "Xanthomonas citri pv. malvacearum",
            type: "Bacterial",
            severity: "High",
            possibility: "High in humid conditions",
            riskLevel: "Critical",
            symptoms: ["Angular, water-soaked leaf spots", "Black arm symptom on stems", "Boll rot and boll shedding", "Severe defoliation"],
            prevention: ["Use resistant varieties (MCU 5, LRA 5166)", "Seed treatment with Streptocycline 100 ppm", "Spray Copper Oxychloride 50% WP @ 3 g/L", "Avoid overhead irrigation"],
            tempRange: "25-30°C",
            humidityRange: ">70%"
        },
        {
            name: "Fusarium Wilt",
            pathogen: "Fusarium oxysporum f.sp. vasinfectum",
            type: "Fungal",
            severity: "High",
            possibility: "Medium to High",
            riskLevel: "High",
            symptoms: ["Yellowing and wilting of leaves", "Browning of vascular bundles", "One-sided wilting initially", "Plant death in severe cases"],
            prevention: ["Grow resistant varieties", "4-year crop rotation", "Soil solarization during summer", "Apply Trichoderma @ 5 g/kg seed"],
            tempRange: "25-32°C",
            humidityRange: "Variable"
        }
    ],
    potato: [
        {
            name: "Late Blight",
            pathogen: "Phytophthora infestans",
            type: "Oomycete",
            severity: "High",
            possibility: "Very High in cool, wet weather",
            riskLevel: "Critical",
            symptoms: ["Water-soaked lesions on leaves", "White fungal growth on leaf undersides", "Brown-black lesions on tubers", "Rapid plant death possible"],
            prevention: ["Plant resistant varieties (Kufri Jyoti)", "Spray Metalaxyl+Mancozeb @ 2.5 g/L preventively", "Remove infected plants immediately", "Ensure proper drainage and hill up"],
            tempRange: "10-25°C",
            humidityRange: ">90%"
        },
        {
            name: "Early Blight",
            pathogen: "Alternaria solani",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["Concentric ring patterns on leaves (target spots)", "Brown-black lesions", "Lower leaves affected first", "Premature defoliation"],
            prevention: ["Crop rotation (3-4 years)", "Spray Mancozeb 75% WP @ 2 g/L", "Remove volunteer potato plants", "Maintain adequate plant nutrition"],
            tempRange: "24-29°C",
            humidityRange: ">80%"
        }
    ],
    sugarcane: [
        {
            name: "Red Rot",
            pathogen: "Colletotrichum falcatum",
            type: "Fungal",
            severity: "High",
            possibility: "High",
            riskLevel: "Critical",
            symptoms: ["Red discoloration of internal stem tissue", "White patches with red margins internally", "Withering and drying of leaves", "Sour smell from infected stalks"],
            prevention: ["Use resistant varieties (Co 0238, CoC 671)", "Hot water treatment of setts (52°C for 30 min)", "Rogue out infected clumps", "Avoid waterlogging"],
            tempRange: "20-30°C",
            humidityRange: ">70%"
        },
        {
            name: "Smut",
            pathogen: "Sporisorium scitamineum",
            type: "Fungal",
            severity: "High",
            possibility: "Medium",
            riskLevel: "High",
            symptoms: ["Whip-like growth from shoot apex", "Black spore mass covering whip", "Stunted growth", "No cane formation from infected shoots"],
            prevention: ["Grow resistant varieties", "Remove and burn whips before spore release", "Hot water treatment of setts", "Avoid ratooning in infected fields"],
            tempRange: "25-32°C",
            humidityRange: "Variable"
        }
    ],
    groundnut: [
        {
            name: "Tikka Disease (Leaf Spot)",
            pathogen: "Cercospora arachidicola",
            type: "Fungal",
            severity: "High",
            possibility: "Very High",
            riskLevel: "Critical",
            symptoms: ["Circular brown spots on leaves", "Yellow halo around spots", "Premature defoliation", "Yield loss up to 50%"],
            prevention: ["Grow resistant varieties (ICGV 86031)", "Spray Mancozeb 75% WP @ 2 g/L at 15-day intervals", "Crop rotation with cereals", "Remove infected plant debris"],
            tempRange: "25-30°C",
            humidityRange: ">80%"
        },
        {
            name: "Rust",
            pathogen: "Puccinia arachidis",
            type: "Fungal",
            severity: "High",
            possibility: "High",
            riskLevel: "High",
            symptoms: ["Rust-colored pustules on leaf undersides", "Yellowing and drying of leaves", "Reduced photosynthesis", "Pod yield reduction"],
            prevention: ["Early sowing", "Spray Chlorothalonil @ 2 g/L", "Use resistant varieties", "Maintain optimal plant density"],
            tempRange: "20-28°C",
            humidityRange: ">70%"
        }
    ],
    onion: [
        {
            name: "Purple Blotch",
            pathogen: "Alternaria porri",
            type: "Fungal",
            severity: "High",
            possibility: "High in warm, humid weather",
            riskLevel: "High",
            symptoms: ["Purple-brown lesions with concentric rings", "Leaf tip dieback", "Bulb rot in storage", "Significant yield loss"],
            prevention: ["Crop rotation (2-3 years)", "Spray Mancozeb 75% WP @ 2 g/L", "Avoid overhead irrigation", "Proper spacing (10×10 cm)"],
            tempRange: "20-30°C",
            humidityRange: ">80%"
        },
        {
            name: "Basal Rot",
            pathogen: "Fusarium oxysporum f.sp. cepae",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["Yellowing and wilting of leaves", "Rotting of basal plate and roots", "White to pink fungal growth", "Bulb decay in storage"],
            prevention: ["Use well-drained soil", "Seed treatment with Carbendazim @ 2 g/kg", "Avoid mechanical injury to bulbs", "Proper curing before storage"],
            tempRange: "25-32°C",
            humidityRange: "Variable"
        }
    ],
    jute: [
        {
            name: "Stem Rot",
            pathogen: "Macrophomina phaseolina",
            type: "Fungal",
            severity: "High",
            possibility: "High in hot, dry conditions",
            riskLevel: "High",
            symptoms: ["Stem rotting near soil level", "Grayish-black discoloration of stem", "Wilting and plant death", "Reduced fiber quality"],
            prevention: ["Crop rotation with non-host crops", "Seed treatment with Thiram @ 3 g/kg", "Avoid water stress", "Balanced NPK fertilization"],
            tempRange: "28-35°C",
            humidityRange: "Variable"
        },
        {
            name: "Anthracnose",
            pathogen: "Colletotrichum corchori",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["Circular spots on cotyledons and leaves", "Reddish-brown lesions", "Seedling mortality", "Stem cankers"],
            prevention: ["Use disease-free seeds", "Spray Carbendazim 50% WP @ 1 g/L", "Remove infected seedlings", "Proper field sanitation"],
            tempRange: "25-30°C",
            humidityRange: ">80%"
        }
    ],
    tobacco: [
        {
            name: "Black Shank",
            pathogen: "Phytophthora nicotianae",
            type: "Oomycete",
            severity: "High",
            possibility: "High",
            riskLevel: "Critical",
            symptoms: ["Black discoloration at stem base", "Wilting of plants", "Root rot", "Sudden plant death"],
            prevention: ["Use resistant varieties (K 326)", "Crop rotation (4 years)", "Apply Metalaxyl @ 2 g/L as soil drench", "Ensure good drainage"],
            tempRange: "24-28°C",
            humidityRange: ">80%"
        },
        {
            name: "Tobacco Mosaic Virus",
            pathogen: "Tobacco mosaic virus (TMV)",
            type: "Viral",
            severity: "High",
            possibility: "Medium",
            riskLevel: "High",
            symptoms: ["Mosaic or mottling pattern on leaves", "Stunted plant growth", "Leaf distortion", "Reduced yield and quality"],
            prevention: ["Use virus-free seedlings", "Remove infected plants immediately", "Control aphid vectors", "Practice strict hygiene (wash hands, tools)"],
            tempRange: "20-30°C",
            humidityRange: "Variable"
        }
    ],
    sunflower: [
        {
            name: "Alternaria Blight",
            pathogen: "Alternaria helianthi",
            type: "Fungal",
            severity: "High",
            possibility: "High",
            riskLevel: "High",
            symptoms: ["Dark brown to black spots on leaves", "Concentric ring pattern", "Stem cankers", "Head infection causing rot"],
            prevention: ["Use resistant hybrids", "Seed treatment with Thiram @ 3 g/kg", "Spray Mancozeb 75% WP @ 2 g/L", "Crop rotation"],
            tempRange: "25-30°C",
            humidityRange: ">80%"
        },
        {
            name: "Downy Mildew",
            pathogen: "Plasmopara halstedii",
            type: "Oomycete",
            severity: "High",
            possibility: "Medium to High",
            riskLevel: "Critical",
            symptoms: ["Stunted and chlorotic plants", "White downy growth on leaf undersides", "Thickened and malformed leaves", "Severe yield loss"],
            prevention: ["Plant resistant hybrids", "Seed treatment with Metalaxyl @ 6 g/kg", "Destroy infected plants", "Avoid susceptible varieties in affected areas"],
            tempRange: "15-20°C",
            humidityRange: ">90%"
        }
    ],
    jowar: [
        {
            name: "Grain Mold",
            pathogen: "Fusarium spp., Curvularia spp.",
            type: "Fungal",
            severity: "High",
            possibility: "Very High at grain maturity",
            riskLevel: "Critical",
            symptoms: ["Discolored and moldy grains", "Pink, red, or black colored grains", "Reduced grain quality", "Loss of market value"],
            prevention: ["Use resistant varieties (CSV 15, M 35-1)", "Avoid late sowing", "Harvest at physiological maturity", "Spray Mancozeb at grain filling stage"],
            tempRange: "25-30°C",
            humidityRange: ">80%"
        },
        {
            name: "Downy Mildew",
            pathogen: "Peronosclerospora sorghi",
            type: "Oomycete",
            severity: "High",
            possibility: "High",
            riskLevel: "High",
            symptoms: ["White downy growth on leaf undersides", "Chlorotic streaks on leaves", "Stunted and bushy growth", "No grain formation"],
            prevention: ["Seed treatment with Metalaxyl @ 6 g/kg", "Rogue out infected plants", "Use resistant varieties", "Avoid ratooning in infected fields"],
            tempRange: "20-25°C",
            humidityRange: ">90%"
        }
    ],
    urad: [
        {
            name: "Yellow Mosaic Virus",
            pathogen: "Mungbean yellow mosaic virus (MYMV)",
            type: "Viral",
            severity: "High",
            possibility: "Very High",
            riskLevel: "Critical",
            symptoms: ["Yellow mosaic patterns on leaves", "Severe stunting", "Reduced flowering and pod formation", "Yield loss up to 100%"],
            prevention: ["Grow resistant varieties (Pant U 19, PU 31)", "Control whitefly vectors with Imidacloprid", "Early sowing to escape peak vector population", "Remove infected plants"],
            tempRange: "25-35°C",
            humidityRange: "Variable"
        },
        {
            name: "Powdery Mildew",
            pathogen: "Erysiphe polygoni",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["White powdery coating on leaves and pods", "Yellowing of affected parts", "Premature leaf drop", "Poor pod development"],
            prevention: ["Proper spacing (30×10 cm)", "Spray Sulfex 80% WP @ 3 g/L", "Avoid excessive nitrogen", "Grow resistant varieties"],
            tempRange: "20-27°C",
            humidityRange: "50-70%"
        }
    ],
    millets: [
        {
            name: "Downy Mildew",
            pathogen: "Sclerospora graminicola",
            type: "Oomycete",
            severity: "High",
            possibility: "High",
            riskLevel: "Critical",
            symptoms: ["White downy growth on leaf undersides", "Chlorosis and leaf twisting", "'Green ear' malformation", "Severe yield loss"],
            prevention: ["Seed treatment with Metalaxyl @ 6 g/kg", "Rogue out infected plants before flowering", "Use resistant varieties", "Avoid late sowing"],
            tempRange: "20-25°C",
            humidityRange: ">85%"
        },
        {
            name: "Blast",
            pathogen: "Magnaporthe grisea",
            type: "Fungal",
            severity: "High",
            possibility: "High in humid conditions",
            riskLevel: "High",
            symptoms: ["Spindle-shaped lesions on leaves", "Neck rot of panicles", "Complete panicle death", "Significant yield reduction"],
            prevention: ["Use resistant varieties", "Spray Tricyclazole 75% WP @ 0.6 g/L", "Avoid excessive nitrogen", "Maintain proper plant spacing"],
            tempRange: "20-28°C",
            humidityRange: ">90%"
        }
    ],
    barley: [
        {
            name: "Stripe Rust",
            pathogen: "Puccinia striiformis f.sp. hordei",
            type: "Fungal",
            severity: "High",
            possibility: "High in cool conditions",
            riskLevel: "Critical",
            symptoms: ["Yellow-orange pustules in stripes on leaves", "Premature leaf drying", "Reduced grain filling", "Yield loss up to 40%"],
            prevention: ["Grow resistant varieties", "Spray Propiconazole 25% EC @ 1 ml/L", "Timely sowing", "Remove volunteer barley plants"],
            tempRange: "10-20°C",
            humidityRange: ">70%"
        },
        {
            name: "Net Blotch",
            pathogen: "Pyrenophora teres",
            type: "Fungal",
            severity: "Medium",
            possibility: "Medium",
            riskLevel: "Moderate",
            symptoms: ["Dark brown net-like lesions on leaves", "Longitudinal and transverse lines", "Reduced photosynthesis", "Lower grain quality"],
            prevention: ["Crop rotation", "Seed treatment with Carbendazim @ 2 g/kg", "Spray Propiconazole at tillering stage", "Use clean seed"],
            tempRange: "15-25°C",
            humidityRange: ">80%"
        }
    ],
    rapeseed: [
        {
            name: "Alternaria Blight",
            pathogen: "Alternaria brassicae",
            type: "Fungal",
            severity: "High",
            possibility: "Very High",
            riskLevel: "Critical",
            symptoms: ["Circular spots with concentric rings on leaves", "Pod infection causing shriveled seeds", "Premature defoliation", "Yield loss up to 35%"],
            prevention: ["Use resistant varieties (Pusa Bold)", "Spray Mancozeb 75% WP @ 2 g/L at 15-day intervals", "Crop rotation", "Destroy infected crop residues"],
            tempRange: "20-25°C",
            humidityRange: ">70%"
        },
        {
            name: "Sclerotinia Stem Rot",
            pathogen: "Sclerotinia sclerotiorum",
            type: "Fungal",
            severity: "High",
            possibility: "High",
            riskLevel: "High",
            symptoms: ["White cottony fungal growth on stems", "Water-soaked lesions on stem", "Stem lodging", "Premature ripening and shriveled seeds"],
            prevention: ["Crop rotation (3-4 years)", "Spray Carbendazim 50% WP @ 1 g/L at early flowering", "Proper drainage", "Avoid dense sowing"],
            tempRange: "15-20°C",
            humidityRange: ">85%"
        }
    ],
};

// @route   GET api/diseases/data
// @desc    Get all crop disease data
// @access  Public
router.get('/data', async (req, res) => {
    try {
        const CropDisease = require('../models/CropDisease');
        let diseaseData = await CropDisease.find();

        if (diseaseData.length === 0) {
            console.log("Seeding Disease Data...");
            const seedData = Object.entries(CROP_DISEASES).map(([crop, diseases]) => ({
                crop,
                diseases
            }));
            await CropDisease.insertMany(seedData);
            diseaseData = await CropDisease.find();
        }

        // Convert back to the format the frontend expects: { rice: [], wheat: [] }
        const formattedData = {};
        diseaseData.forEach(item => {
            formattedData[item.crop] = item.diseases;
        });

        res.json({
            diseaseData: formattedData
        });
    } catch (err) {
        console.error("Error in diseases/data:", err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

module.exports = router;
