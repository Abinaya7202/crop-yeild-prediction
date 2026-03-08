import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';

import Register from './components/Register';
import Login from './components/Login';
// import ForgotPassword from './components/ForgotPassword';
import Dashboard from './components/Dashboard';
import DashboardHome from './components/DashboardHome';
import EditProfile from './components/EditProfile';

// import AdminRegister from './components/admin/AdminRegister';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import UserDetails from './components/admin/UserDetails';
import PredictionAnalytics from './components/admin/PredictionAnalytics';
import CropManagement from './components/admin/CropManagement';
import FertilizerManagement from './components/admin/FertilizerManagement';
import PestManagement from './components/admin/PestManagement';
import IrrigationManagement from './components/admin/IrrigationManagement';
import DiseaseManagement from './components/admin/DiseaseManagement';
import PriceManagement from './components/admin/PriceManagement';

import SupportedCrops from './components/SupportedCrops';
import Predictions from './components/Predictions';
import CropPrices from './components/CropPrices';
import FertilizerRecommendation from './components/FertilizerRecommendation';
import UserIrrigationManagement from './components/IrrigationManagement';
import DiseaseWarning from './components/DiseaseWarning';
import PestWarning from './components/PestWarning';
import Reports from './components/Reports';

import './App.css';

function App() {
    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            {/* Navbar takes only required height */}
            <Navbar />

            {/* Pages fill remaining height */}
            <div style={{ flex: 1 }}>
                <Routes>
                    <Route path="/" element={<Home />} />

                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    {/* <Route path="/forgot-password" element={<ForgotPassword />} /> */}

                    {/* Admin Routes */}
                    {/* <Route path="/admin/register" element={<AdminRegister />} /> */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<UserDetails />} />
                    <Route path="/admin/predictions" element={<PredictionAnalytics />} />
                    <Route path="/admin/crops" element={<CropManagement />} />
                    <Route path="/admin/fertilizers" element={<FertilizerManagement />} />
                    <Route path="/admin/pests" element={<PestManagement />} />
                    <Route path="/admin/irrigation" element={<IrrigationManagement />} />
                    <Route path="/admin/diseases" element={<DiseaseManagement />} />
                    <Route path="/admin/prices" element={<PriceManagement />} />

                    {/* Dashboard Routes */}
                    <Route path="/dashboard" element={<Dashboard />}>
                        <Route index element={<DashboardHome />} />
                        <Route path="profile" element={<EditProfile />} />
                        <Route path="crops" element={<SupportedCrops />} />
                        <Route path="predictions" element={<Predictions />} />
                        <Route path="prices" element={<CropPrices />} />
                        <Route path="fertilizer" element={<FertilizerRecommendation />} />
                        <Route path="irrigation" element={<UserIrrigationManagement />} />
                        <Route path="disease-warning" element={<DiseaseWarning />} />
                        <Route path="pest-warning" element={<PestWarning />} />
                        <Route path="reports" element={<Reports />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </div>
        </div>
    );
}

export default App;
