const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));


// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', require('./routes/admin'));
app.use('/api/crops', require('./routes/crops'));
app.use('/api/home', require('./routes/home'));
app.use('/api/predictions', require('./routes/predictions'));
app.use('/api/prices', require('./routes/prices'));
app.use('/api/fertilizer', require('./routes/fertilizer'));
app.use('/api/irrigation', require('./routes/irrigation'));
app.use('/api/diseases', require('./routes/diseases'));
app.use('/api/pests', require('./routes/pests'));
app.use('/api/activities', require('./routes/activities'));


app.get('/', (req, res) => {
    res.send('Crop Yield Prediction API is running...');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
