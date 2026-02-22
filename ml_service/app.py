from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Load models
yield_model = joblib.load("crop_model.pkl")
price_model = joblib.load("crop_price_model.pkl") 



# ----------------- INPUT SCHEMAS -----------------
class PredictInput(BaseModel):
    area: float
    rainfall: float
    fertilizer: float
    pesticide: float
    crop: str
    state: str
    soil_type: str
    season: str

class PriceInput(BaseModel):
    state: str
    crop: str
    season: str
    rainfall: float


# ----------------- MODULE 1: YIELD -----------------
@app.post("/predict")
def predict(data: PredictInput):
    input_df = pd.DataFrame([{
        "Area": data.area,
        "Annual_Rainfall": data.rainfall,
        "Fertilizer": data.fertilizer,
        "Pesticide": data.pesticide,
        "Crop": data.crop,
        "State": data.state,
        "Soil_type": data.soil_type,
        "Season": data.season
    }])

    prediction = yield_model.predict(input_df)[0]
    return {
        "predicted_yield": round(float(prediction), 2),
        "total_production": round(float(prediction * data.area), 2)
    }
# ----------------- MODULE 3: PRICE PREDICTION -----------------
@app.post("/predict-price")
def predict_price(data: PriceInput):
    df = pd.DataFrame([{
        "State": data.state,
        "Crop Type": data.crop,
        "Season": data.season,
        "Rainfall (mm)": data.rainfall
    }])

    price = price_model.predict(df)[0]

    return {
        "predicted_price": round(float(price), 2),
        "unit": "₹ per ton",
        "message": "Price prediction based on historical trend patterns."
    }


