# 🌱 Crop Yield Prediction System

A comprehensive MERN-stack application integrated with a Python-based Machine Learning service to provide accurate crop yield and price predictions, along with agricultural management tools for farmers and administrators.

---

## 🚀 Features

### 🌾 Prediction Modules
- **Crop Yield Prediction**: Predicts yield and total production based on area, rainfall, fertilizer, pesticide usage, soil type, and season.
- **Market Price Prediction**: Forecasts crop prices (₹ per ton) based on historical trends, state, and environmental factors.

### 🛠️ Agricultural Management
- **Fertilizer Recommendations**: Personalized suggestions for optimal crop growth.
- **Irrigation Guidance**: Tools to manage and optimize water usage.
- **Disease Detection**: Information and management strategies for various crop diseases.
- **Pest Control**: Comprehensive guides on managing agricultural pests.

### 📊 Admin & User Dashboards
- **Admin Dashboard**: Manage crops, users, and system data.
- **User Dashboard**: Track activities, predictions, and agricultural history.
- **Secure Authentication**: JWT-based login and registration system.

---

## 🏗️ Architecture

The system is built using a microservices-inspired architecture:

1.  **Frontend**: React-based SPA for a dynamic user interface.
2.  **Backend**: Node.js/Express API handling business logic and data persistence.
3.  **ML Service**: FastAPI-powered service for high-performance model inference.
4.  **Database**: MongoDB for flexible data storage.

---

## 🛠️ Tech Stack

| Module | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Bootstrap, Axios, React Router |
| **Backend** | Node.js, Express, Mongoose, JWT, Multer |
| **ML Service** | Python, FastAPI, Scikit-learn, Pandas, Joblib |
| **Database** | MongoDB |

---

## ⚙️ Setup Instructions

### 1. ML Service (FastAPI)
Predictive models are served via FastAPI.
```bash
cd ml_service
# Install dependencies
pip install -r requirements.txt
# Run the server
uvicorn app:app --reload --port 8000
```

### 2. Backend (Node.js/Express)
Handles authentication and data management.
```bash
cd backend
# Install dependencies
npm install
# Configure .env (MongoDB URI, JWT Secret)
npm run dev
```

### 3. Frontend (React)
The user interface.
```bash
cd frontend
# Install dependencies
npm install
# Run the development server
npm run dev
```

---

## 📡 API Endpoints (ML Service)

- `POST /predict`: Predicts crop yield and production.
- `POST /predict-price`: Forecasts crop market prices.

---

## 📂 Project Structure

```text
CropYeildPrediction/
├── frontend/        # React application
├── backend/         # Express API
├── ml_service/      # Python FastAPI & ML Models
└── README.md        # Project documentation
```

---

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License
This project is licensed under the ISC License.
