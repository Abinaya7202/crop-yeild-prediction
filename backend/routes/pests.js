const express = require('express');
const router = express.Router();

const CROP_PESTS = {
    rice: [
        { name: "Brown Plant Hopper", type: "Sap Sucker", severity: "High", riskLevel: "Critical", easySymptoms: "Yellow-brown burnt patches in field. Plants dry suddenly from bottom up. Small brown insects at stem base.", damage: "Can destroy entire field in 7-10 days. 60-100% yield loss", easyPrevention: "Don't over-use urea. Plant resistant varieties. Keep 2-3 cm water in field.", control: "Spray Imidacloprid or Buprofezin. Use neem oil every 10 days.", season: "Kharif (July-Oct)" },
        { name: "Stem Borer", type: "Borer", severity: "High", riskLevel: "High", easySymptoms: "Young: center shoot dries. Older: grain head turns white and empty. Small holes on stem.", damage: "20-50% yield loss. Damaged plants produce no grain", easyPrevention: "Clean field after harvest. Summer plowing. Use moth traps. Plant on time.", control: "Put Cartap granules in center. Use pheromone traps. Release Trichogramma.", season: "All seasons" },
        { name: "Leaf Folder", type: "Leaf Feeder", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Leaves rolled like tube with green caterpillar inside. White scratch marks on leaves.", damage: "10-30% yield loss", easyPrevention: "Don't over-fertilize with urea. Use light traps at night. Drain water sometimes.", control: "Spray Chlorantraniliprole or Fipronil. Use neem oil.", season: "Throughout crop" },
        { name: "Gall Midge", type: "Gall Former", severity: "Medium", riskLevel: "Moderate", easySymptoms: "New shoots look like closed silver tubes. Stem becomes thick where maggot lives.", damage: "15-70% yield loss", easyPrevention: "Plant resistant varieties. Plant at same time as neighbors. Flood field after harvest.", control: "Apply Carbofuran or Fipronil granules. No spray works once inside.", season: "0-40 days" }
    ],
    wheat: [
        { name: "Aphid", type: "Sap Sucker", severity: "High", riskLevel: "Critical", easySymptoms: "Tiny green/black bugs on leaves and grain heads. Yellow sticky leaves. Ants attracted.", damage: "30-50% grain weight loss. Spreads virus", easyPrevention: "Sow early (Oct-Nov). Don't over-use urea in Feb-Mar. Spray at first sight.", control: "Spray Dimethoate or Imidacloprid. Use neem oil + soap. Water spray works.", season: "Jan-Mar" },
        { name: "Termite", type: "Root Feeder", severity: "High", riskLevel: "High", easySymptoms: "Round patches of yellow dying plants. Roots eaten. Mud tunnels on stem base.", damage: "10-40% crop destruction", easyPrevention: "Deep summer plowing. Regular irrigation. Treat seeds with Chlorpyrifos.", control: "Apply Chlorpyrifos or Fipronil with irrigation. Flood if possible.", season: "Throughout" },
        { name: "Army Worm", type: "Leaf Feeder", severity: "High", riskLevel: "Critical", easySymptoms: "Big caterpillars eat leaves fast. Move in groups. Field bare in few days.", damage: "100% leaf loss possible", easyPrevention: "Daily check in Jan-Feb. Spray immediately. Act very fast.", control: "Spray Chlorpyrifos or Quinalphos in evening. Hand-pick if few.", season: "Jan-Feb" }
    ],
    maize: [
        { name: "Fall Army Worm", type: "Leaf Feeder", severity: "High", riskLevel: "Critical", easySymptoms: "Young leaves have transparent windows. Big holes later. Caterpillar with Y-mark on head in center.", damage: "20-70% yield loss", easyPrevention: "Check every 3 days. Use traps. Spray immediately. Put neem powder in center.", control: "Spray Emamectin or Chlorantraniliprole in evening. Apply Bt spray.", season: "All season" },
        { name: "Stem Borer", type: "Borer", severity: "High", riskLevel: "High", easySymptoms: "Center leaf dries in young plants. Holes in stem. Plants break in wind.", damage: "25-80% yield loss", easyPrevention: "Clean field after harvest. Summer plowing. Use moth traps.", control: "Apply Carbofuran in whorl. Spray Chlorantraniliprole. Release Trichogramma.", season: "Vegetative-Reproductive" },
        { name: "Shoot Fly", type: "Shoot Damager", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Dried center leaf in 1-3 week plants. Small hole near soil. White maggot inside stem.", damage: "10-30% plant loss", easyPrevention: "MOST IMPORTANT: Treat seeds with Imidacloprid. Water regularly first month.", control: "Spray Dimethoate at 10-15 days. Focus on prevention.", season: "First 3 weeks" }
    ],
    cotton: [
        { name: "Pink Bollworm", type: "Boll Damager", severity: "High", riskLevel: "Critical", easySymptoms: "Flowers don't open (rosette). Tiny holes on bolls. Pink caterpillar inside eating seeds.", damage: "30-60% yield loss. Poor quality", easyPrevention: "Use Bt cotton. Remove plants within 1 week after picking. Summer plowing. 20 pheromone traps/hectare.", control: "Spray Thiodicarb or Emamectin in evening. Remove rosette flowers.", season: "Aug-Nov" },
        { name: "Whitefly", type: "Virus Spreader", severity: "High", riskLevel: "Critical", easySymptoms: "Tiny white flies on leaves. Leaves yellow and curl. Black fungus on sticky leaves.", damage: "Spreads leaf curl virus. 100% loss possible", easyPrevention: "Check leaf undersides daily. Yellow sticky traps. Weekly neem spray. Act immediately.", control: "Spray Spiromesifen or Diafenthiuron. Spray undersides. Rotate chemicals.", season: "Throughout (peak hot)" },
        { name: "American Bollworm", type: "Boll Borer", severity: "High", riskLevel: "High", easySymptoms: "Big fat caterpillars (green/brown/black). Large holes in bolls. One damages many.", damage: "30-60% yield loss", easyPrevention: "Daily monitoring. Pheromone traps. Hand-pick if few. Spray at damage start.", control: "Spray Emamectin or Spinosad in evening. Apply NPV. Rotate chemicals.", season: "Flowering-Boll" },
        { name: "Aphid", type: "Sap Sucker", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Tiny black bugs on new leaves and buds. Curled leaves. Sticky drips.", damage: "15-40% yield loss", easyPrevention: "Don't over-use urea. Plant marigold around field. Spray at first sight.", control: "Spray Dimethoate or Imidacloprid. Use neem + soap. Water spray.", season: "Early vegetative" }
    ],
    potato: [
        { name: "Aphid", type: "Virus Spreader", severity: "High", riskLevel: "Critical", easySymptoms: "Small green bugs under leaves. Curled yellow leaves. SPREADS VIRUS (cannot cure).", damage: "Direct 10-20% + virus 30-70% loss", easyPrevention: "Use certified seeds. Remove old potato plants. Daily check. Spray at FIRST sign!", control: "Spray Imidacloprid or Thiamethoxam immediately. Don't wait - act fast!", season: "Oct-Nov peak" },
        { name: "Potato Tuber Moth", type: "Tuber Borer", severity: "High", riskLevel: "High", easySymptoms: "Field: White winding lines on leaves. Storage: Holes in potatoes with tunnels inside.", damage: "Field 10-30%. Storage 50-100%", easyPrevention: "Cover tubers with soil. Harvest on time. Store cool and dark. Remove damaged ones.", control: "Spray Chlorpyrifos on leaves. Dust stored potatoes with Malathion. Pheromone traps.", season: "Late + storage" },
        { name: "White Grub", type: "Root Feeder", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Round patches of wilted yellow plants. Eaten roots. White C-shaped grubs in soil.", damage: "20-50% in patches", easyPrevention: "Deep summer plowing (Apr-May). Kill grubs found. Light trap for brown beetles (May-Jun).", control: "Apply Chlorpyrifos or Phorate at planting. Soil drench if attack occurs.", season: "Throughout" }
    ],
    sugarcane: [
        { name: "Early Shoot Borer", type: "Shoot Borer", severity: "High", riskLevel: "Critical", easySymptoms: "Young plant center shoot dries (dead heart). Easily pulls out. Holes with waste at base.", damage: "25-35% cane loss", easyPrevention: "Plant resistant varieties. Clean after harvest. Pheromone traps. Put granules in center.", control: "Apply Carbofuran or Fipronil in whorl. Spray Chlorantraniliprole. Release Trichogramma.", season: "First 2-5 months" },
        { name: "Top Borer", type: "Top Borer", severity: "High", riskLevel: "High", easySymptoms: "Top dries and looks bunchy. Multiple small shoots from top. Dead heart in 5-7 month crop.", damage: "20-30% weight loss. Low sugar", easyPrevention: "Remove dried tops. Pheromone traps. Remove dry leaves regularly.", control: "Inject Monocrotophos in nodes. Spray Chlorantraniliprole on top. Hard to control inside.", season: "5-7 months" },
        { name: "Whitefly", type: "Sap Sucker", severity: "Medium", riskLevel: "Moderate", easySymptoms: "White flies under leaves. Yellow spots on top. Black mold. Sticky honeydew.", damage: "10-30% sugar loss", easyPrevention: "Remove lower dry leaves. Regular irrigation. Yellow traps. Early planting.", control: "Spray Buprofezin or Imidacloprid. Neem oil. Spray undersides. High pressure helps.", season: "Throughout" }
    ],
    groundnut: [
        { name: "Leaf Miner", type: "Leaf Miner", severity: "Medium", riskLevel: "Moderate", easySymptoms: "White winding lines on leaves. Looks like sketch. Small caterpillar inside making tunnel.", damage: "15-25% yield loss", easyPrevention: "Remove weeds. Neem cake in soil. Regular neem spray. Plant on time.", control: "Spray Quinalphos or Profenophos. Neem oil 5ml/liter. Remove bad leaves.", season: "Vegetative" },
        { name: "Aphid", type: "Sap Sucker", severity: "High", riskLevel: "High", easySymptoms: "Small black bugs on tender leaves and flowers. Curled leaves. SPREADS ROSETTE VIRUS.", damage: "Direct 10-20% + virus 30-80%", easyPrevention: "Use virus-free seeds. Remove infected plants fast. Control aphids from start. Reflective mulch.", control: "Spray Dimethoate or Imidacloprid at first sign. Neem + soap. Target new growth.", season: "Flowering" },
        { name: "Tobacco Caterpillar", type: "Leaf Feeder", severity: "High", riskLevel: "High", easySymptoms: "Many caterpillars eat together. Leaves completely eaten, only veins left. Destroy in 3-4 days.", damage: "Complete defoliation. 40-100% loss", easyPrevention: "Daily check. Collect egg masses from under leaves. Light traps. Hand-pick young ones.", control: "Spray Quinalphos or Chlorpyrifos IMMEDIATELY in evening. Apply NPV. Act very fast.", season: "Throughout" }
    ],
    onion: [
        { name: "Thrips", type: "Sap Sucker", severity: "High", riskLevel: "High", easySymptoms: "Very tiny insects (pencil tip size). Silvery white streaks on leaves. Tips dry. Stunted plants.", damage: "30-60% bulb size reduction", easyPrevention: "Blue sticky traps. Weekly neem spray. Regular irrigation. Don't plant near old onion.", control: "Spray Fipronil or Dimethoate. Apply Spinosad. Spray morning/evening. Repeat 7-10 days.", season: "Throughout (peak dry)" },
        { name: "Onion Maggot", type: "Bulb Borer", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Seedlings wilt and die. White maggots in bulb and base. Bulbs rot. Bad smell.", damage: "20-40% plant destruction", easyPrevention: "Use healthy transplants. Treat seedbed soil. No fresh manure. Destroy affected plants with soil.", control: "Apply Chlorpyrifos at transplanting. Drench with Dimethoate. Remove affected plants.", season: "Seedling-Bulb" }
    ],
    sunflower: [
        { name: "Capitulum Borer", type: "Head Borer", severity: "High", riskLevel: "Critical", easySymptoms: "Caterpillars bore into flower head. Webbing and waste on head. Seeds eaten. Holes visible.", damage: "30-90% seed loss. Poor quality", easyPrevention: "Monitor from flowering. Pheromone traps. Grow marigold around. Hand-pick caterpillars.", control: "Spray Quinalphos or Indoxacarb on heads in evening. Repeat weekly. Apply NPV.", season: "Flowering-Maturity" },
        { name: "Aphid", type: "Sap Sucker", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Black bugs on tender parts, buds, flower backs. Sticky honeydew. Ants present. Stunted.", damage: "15-30% seed and oil loss", easyPrevention: "Avoid excess nitrogen. Conserve ladybird beetles. Regular neem spray.", control: "Spray Dimethoate or Imidacloprid. Neem + soap. Water spray works.", season: "Pre-flowering-Flowering" }
    ],
    tobacco: [
        { name: "Tobacco Caterpillar", type: "Leaf Feeder", severity: "High", riskLevel: "Critical", easySymptoms: "Many caterpillars eat in groups. Complete defoliation. Only veins remain. Very fast damage.", damage: "Can destroy in 2-3 days. 100% loss", easyPrevention: "DAILY monitoring essential. Collect egg masses under leaves. Light traps. Hand-pick immediately.", control: "Spray Chlorpyrifos or Quinalphos IMMEDIATELY in evening. Apply NPV. Act in hours.", season: "Throughout" },
        { name: "Aphid", type: "Virus Spreader", severity: "High", riskLevel: "High", easySymptoms: "Green bugs on young leaves. Leaves curl down. Sticky. SPREADS MOSAIC VIRUS (no cure).", damage: "Direct 10-20% + virus 40-100%", easyPrevention: "Virus-free seedlings. Remove infected plants. Control aphids from first. Reflective mulch in nursery.", control: "Spray Imidacloprid or Dimethoate at first sign. Spray undersides. Repeat weekly if needed.", season: "Nursery-Early field" }
    ],
    jowar: [
        { name: "Shoot Fly", type: "Shoot Damager", severity: "High", riskLevel: "High", easySymptoms: "Dead heart in young plants (1-3 weeks). Center leaf dries. Small hole at base. White maggot inside.", damage: "Destroys 20-70% young plants", easyPrevention: "TREAT SEEDS with Imidacloprid before sowing (MOST IMPORTANT). Plant right time. High seed rate.", control: "Seed treatment is main control. Spray Dimethoate at 7-10 days. Once inside, spray doesn't work.", season: "First 3 weeks" },
        { name: "Stem Borer", type: "Borer", severity: "High", riskLevel: "High", easySymptoms: "Dead heart in older plants. Holes in stem with waste. Caterpillar inside. Plants break easily.", damage: "25-50% grain loss", easyPrevention: "Remove stubbles after harvest. Summer plowing. Pheromone traps. Resistant varieties.", control: "Apply Carbofuran in whorl. Spray Chlorantraniliprole. Release Trichogramma.", season: "Vegetative-Flowering" },
        { name: "Aphid", type: "Sap Sucker", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Yellow/green bugs on leaves and heads. Honeydew and black mold. Lower leaves yellow.", damage: "15-30% grain quality loss", easyPrevention: "Avoid late sowing. Don't over-use nitrogen. Conserve ladybirds.", control: "Spray Dimethoate or Imidacloprid. Neem oil. High pressure water.", season: "Grain filling" }
    ],
    urad: [
        { name: "Pod Borer", type: "Pod Borer", severity: "High", riskLevel: "High", easySymptoms: "Caterpillars bore into flowers and pods. Webbing on flowers. Holes in pods. Seeds eaten.", damage: "30-70% pod loss", easyPrevention: "Monitor from flowering. Pheromone traps. Remove damaged pods. Grow marigold trap crop.", control: "Spray Quinalphos or Indoxacarb at flower/pod stage. Apply NPV. Spray every 10 days.", season: "Flowering-Pod" },
        { name: "Whitefly", type: "Virus Spreader", severity: "High", riskLevel: "Critical", easySymptoms: "Tiny white flies under leaves. Yellow mosaic on leaves (virus). Stunted plants. Sticky.", damage: "Virus causes 50-100% loss", easyPrevention: "Yellow sticky traps. Plant resistant varieties. Remove infected plants. Control from start.", control: "Spray Imidacloprid or Thiamethoxam. Apply Spiromesifen. Weekly neem. Must control early.", season: "Throughout (peak warm)" }
    ],
    jute: [
        { name: "Jute Semilooper", type: "Leaf Feeder", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Green caterpillars eat leaves. Large holes. Move in looping manner. Defoliation.", damage: "20-40% yield loss", easyPrevention: "Monitor regularly. Hand-pick if few. Use light traps. Grow mixed crops.", control: "Spray Quinalphos or Chlorpyrifos. Apply NPV. Encourage birds in field.", season: "Vegetative" },
        { name: "Yellow Mite", type: "Mite", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Leaves turn yellow and bronze. Very tiny mites under leaves. Leaf curl. Stunted growth.", damage: "15-35% fiber quality loss", easyPrevention: "Avoid water stress. Spray water on leaves. Remove weeds. Don't over-fertilize.", control: "Spray Dicofol or Propargite. Spray leaf undersides. Repeat after 10 days. Sulfur dust.", season: "Vegetative" }
    ],
    millets: [
        { name: "Shoot Fly", type: "Shoot Damager", severity: "High", riskLevel: "High", easySymptoms: "Dead heart in young plants. Center dries. Small hole at base. Maggot inside stem.", damage: "30-70% young plant loss", easyPrevention: "Treat seeds with Imidacloprid. Plant at right time. Use recommended seed rate.", control: "Seed treatment is best. Spray Dimethoate early. Once inside, spray ineffective.", season: "First 3 weeks" },
        { name: "Stem Borer", type: "Borer", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Dead heart in older plants. Holes in stem. Caterpillar inside. Weak plants that break.", damage: "20-40% yield loss", easyPrevention: "Clean field after harvest. Summer plowing. Use pheromone traps.", control: "Apply Carbofuran in whorl. Spray Chlorantraniliprole. Release Trichogramma.", season: "Vegetative-Reproductive" }
    ],
    barley: [
        { name: "Aphid", type: "Sap Sucker", severity: "High", riskLevel: "High", easySymptoms: "Small green bugs on leaves and ears. Yellow patches. Sticky leaves. Curled leaves.", damage: "20-40% grain weight loss", easyPrevention: "Early sowing. Avoid late nitrogen application. Remove volunteer plants.", control: "Spray Dimethoate or Imidacloprid. Neem oil + soap. Water spray.", season: "Grain filling" },
        { name: "Shoot Fly", type: "Shoot Damager", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Dead heart in seedlings. Center shoot dries. Small maggot inside.", damage: "15-30% seedling loss", easyPrevention: "Treat seeds with Imidacloprid. Timely sowing. Proper seed rate.", control: "Seed treatment primary. Spray Dimethoate at 7-10 days if needed.", season: "First 3 weeks" }
    ],
    rapeseed: [
        { name: "Aphid", type: "Sap Sucker", severity: "High", riskLevel: "High", easySymptoms: "Green/black bugs on tender parts and pods. Curled leaves. Sticky. Poor pod filling.", damage: "30-60% yield loss", easyPrevention: "Avoid excess nitrogen. Early sowing. Conserve ladybirds. Neem spray.", control: "Spray Dimethoate or Imidacloprid at flower/pod stage. Neem + soap. Repeat 10 days.", season: "Flowering-Podding" },
        { name: "Painted Bug", type: "Sap Sucker", severity: "Medium", riskLevel: "Moderate", easySymptoms: "Red and black bugs on pods. Shriveled seeds. Poor oil content. Bugs visible on plants.", damage: "20-40% seed damage", easyPrevention: "Early harvesting. Clean field borders. Remove weeds.", control: "Spray Quinalphos or Endosulfan on pods. Repeat if needed. Hand-pick if few.", season: "Pod maturity" }
    ]
};

const Pest = require('../models/Pest');

// Seed function to migrate hardcoded data to DB if empty
const seedPestData = async () => {
    try {
        const count = await Pest.countDocuments();
        if (count === 0) {
            console.log('Seeding Pest data to MongoDB...');
            const seedData = [];
            Object.entries(CROP_PESTS).forEach(([crop, pests]) => {
                pests.forEach(pest => {
                    seedData.push({ crop, ...pest });
                });
            });
            await Pest.insertMany(seedData);
            console.log('Pest data seeded successfully.');
        }
    } catch (err) {
        console.error('Error seeding pest data:', err.message);
    }
};

seedPestData();

// @route   GET api/pests/data
// @desc    Get all crop pest data
// @access  Public
router.get('/data', async (req, res) => {
    try {
        const dbPests = await Pest.find();

        // Convert array back to the expected object format for the frontend
        const pestData = {};
        dbPests.forEach(item => {
            const { crop, _id, __v, createdAt, ...rest } = item.toObject();
            if (!pestData[crop]) {
                pestData[crop] = [];
            }
            pestData[crop].push(rest);
        });

        res.json({
            pestData
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
