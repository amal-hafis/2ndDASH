from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

app = FastAPI()

# ✅ Allow frontend (React) to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change to your frontend URL later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🗺️ Load GeoJSON using path relative to this file
GEOJSON_PATH = Path(__file__).resolve().parent / "flood_zones_realistic-1.geojson"
with GEOJSON_PATH.open(encoding="utf-8") as f:
    geo_data = json.load(f)


# -----------------------------------
# 🗺️ GET ALL ZONES (GeoJSON)
# -----------------------------------
@app.get("/zones")
def get_zones():
    return geo_data


# -----------------------------------
# 🧠 HYBRID FLOOD RISK ENGINE
# -----------------------------------
def calculate_risk(data):
    rainfall = data.get("rainfall", 0)
    waste = data.get("waste", 0)
    capacity = data.get("capacity", 100)
    slope = data.get("slope", 3)
    permeability = data.get("permeability", 50)
    integrity = data.get("structuralIntegrity", 80)
    blockage = data.get("chronicBlockageIndex", 50)

    # 🔥 Base model (same logic as your frontend)
    risk = (
        rainfall * 0.25 +
        waste * 0.15 +
        (100 - capacity) * 0.20 +
        (100 - permeability) * 0.15 +
        (100 - integrity) * 0.10 +
        blockage * 0.15
    )

    # ⚡ Non-linear effects
    if slope < 1.5:
        risk += 15
    elif slope > 5:
        risk -= 10

    if rainfall > 180:
        risk *= 1.4

    return max(0, min(100, round(risk)))


# -----------------------------------
# 🌊 PREDICT FLOOD (GLOBAL)
# -----------------------------------
@app.post("/predict")
def predict(data: dict):
    risk_score = calculate_risk(data)

    return {
        "cityRiskScore": risk_score,
        "systemMode": (
            "COLLAPSE" if risk_score > 85 else
            "CRISIS" if risk_score > 70 else
            "STRESS" if risk_score > 50 else
            "NORMAL"
        )
    }


# -----------------------------------
# 🗺️ ZONE-WISE RISK (IMPORTANT)
# -----------------------------------
@app.post("/zone-risks")
def zone_risks(data: dict):
    zones = geo_data["features"]

    results = []

    for zone in zones:
        name = zone["properties"].get("name", "Unknown")

        # 👉 You can later replace this with real GIS data per zone
        zone_data = {
            **data,
            "slope": data.get("slope", 3),
            "permeability": data.get("permeability", 50),
        }

        score = calculate_risk(zone_data)

        results.append({
            "zone": name,
            "score": score
        })

    return {"zoneRisks": results}


# -----------------------------------
# 🌦️ LIVE WEATHER (OPEN-METEO, no key)
# -----------------------------------
@app.get("/weather/current")
def current_weather(latitude: float = 28.6139, longitude: float = 77.2090):
    params = urlencode({
        "latitude": latitude,
        "longitude": longitude,
        "current": "temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m",
        "timezone": "auto"
    })
    url = f"https://api.open-meteo.com/v1/forecast?{params}"

    with urlopen(url, timeout=12) as response:
        payload = json.loads(response.read().decode("utf-8"))

    current = payload.get("current", {})
    # Convert current hourly rain into a dashboard-friendly rainfall scale.
    rainfall_mm = int(round((current.get("rain", 0) or 0) * 24))
    rainfall_mm = max(0, min(300, rainfall_mm))

    return {
        "latitude": latitude,
        "longitude": longitude,
        "temperatureC": current.get("temperature_2m"),
        "humidity": current.get("relative_humidity_2m"),
        "windSpeedKmh": current.get("wind_speed_10m"),
        "rainMmLastHour": current.get("rain", 0),
        "precipitationMmLastHour": current.get("precipitation", 0),
        "rainfallForModel": rainfall_mm,
        "time": current.get("time")
    }


# -----------------------------------
# 🌐 DELHI LIVE INPUTS (open-source only)
# -----------------------------------
@app.get("/delhi/live-inputs")
def delhi_live_inputs():
    latitude = 28.6139
    longitude = 77.2090

    weather_url = (
        "https://api.open-meteo.com/v1/forecast?"
        + urlencode({
            "latitude": latitude,
            "longitude": longitude,
            "current": "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,rain,wind_speed_10m,pressure_msl,cloud_cover,visibility",
            "hourly": "precipitation_probability,precipitation,temperature_2m",
            "daily": "uv_index_max,sunrise,sunset",
            "forecast_days": 1,
            "timezone": "auto"
        })
    )
    air_url = (
        "https://air-quality-api.open-meteo.com/v1/air-quality?"
        + urlencode({
            "latitude": latitude,
            "longitude": longitude,
            "current": "pm2_5,pm10,us_aqi",
            "timezone": "auto"
        })
    )

    with urlopen(weather_url, timeout=12) as response:
        weather_payload = json.loads(response.read().decode("utf-8"))
    with urlopen(air_url, timeout=12) as response:
        air_payload = json.loads(response.read().decode("utf-8"))

    current_weather_data = weather_payload.get("current", {})
    hourly = weather_payload.get("hourly", {})
    daily = weather_payload.get("daily", {})
    precip_prob = hourly.get("precipitation_probability", [])
    hourly_precip = hourly.get("precipitation", [])
    hourly_temp = hourly.get("temperature_2m", [])
    rain_last_hour = current_weather_data.get("rain", 0) or 0
    humidity = current_weather_data.get("relative_humidity_2m", 0) or 0
    wind_speed = current_weather_data.get("wind_speed_10m", 0) or 0
    temperature = current_weather_data.get("temperature_2m", 30) or 30
    max_precip_prob = max(precip_prob[:6]) if precip_prob else 0
    total_rain_next_24h = round(sum(hourly_precip[:24]), 1) if hourly_precip else 0
    temp_max_24h = round(max(hourly_temp[:24]), 1) if hourly_temp else temperature
    temp_min_24h = round(min(hourly_temp[:24]), 1) if hourly_temp else temperature
    uv_index_max = (daily.get("uv_index_max") or [None])[0]
    sunrise = (daily.get("sunrise") or [None])[0]
    sunset = (daily.get("sunset") or [None])[0]

    # Convert open data into simulator sliders (0-100 / specific ranges).
    rainfall_for_model = max(0, min(300, int(round(rain_last_hour * 24))))
    capacity_for_model = max(10, min(100, int(round(100 - (max_precip_prob * 0.6)))))
    permeability_for_model = max(10, min(95, int(round(80 - (humidity * 0.5)))))
    waste_for_model = max(20, min(95, int(round(40 + (max_precip_prob * 0.4)))))
    structural_integrity_for_model = max(30, min(95, int(round(88 - (temperature - 25) * 1.5))))
    blockage_index_for_model = max(20, min(95, int(round(45 + (rainfall_for_model * 0.12)))))

    air_current = air_payload.get("current", {})
    pm25 = air_current.get("pm2_5")
    pm10 = air_current.get("pm10")
    aqi = air_current.get("us_aqi")
    aqi = int(aqi) if aqi is not None else None

    if aqi is None:
        air_quality_band = "UNKNOWN"
    elif aqi <= 50:
        air_quality_band = "GOOD"
    elif aqi <= 100:
        air_quality_band = "MODERATE"
    elif aqi <= 150:
        air_quality_band = "UNHEALTHY_SENSITIVE"
    elif aqi <= 200:
        air_quality_band = "UNHEALTHY"
    elif aqi <= 300:
        air_quality_band = "VERY_UNHEALTHY"
    else:
        air_quality_band = "HAZARDOUS"

    # Rough urban flash-flood pressure index (0-100), Delhi oriented.
    pressure_index = int(round(
        (rainfall_for_model * 0.35)
        + (max_precip_prob * 0.20)
        + ((100 - capacity_for_model) * 0.20)
        + (blockage_index_for_model * 0.15)
        + ((aqi or 100) * 0.10)
    ))
    pressure_index = max(0, min(100, pressure_index))

    live_alerts = []
    if pressure_index >= 75:
        live_alerts.append({"level": "critical", "title": "Flood Pressure Escalating", "desc": "Rapid runoff and drainage stress require immediate mitigation deployment."})
    elif pressure_index >= 55:
        live_alerts.append({"level": "warning", "title": "Elevated Flood Pressure", "desc": "Monitor vulnerable corridors and prepare pump teams for standby."})
    else:
        live_alerts.append({"level": "normal", "title": "Hydrology Stable", "desc": "No immediate hydrology escalation detected in live Delhi feed."})

    if max_precip_prob >= 70:
        live_alerts.append({"level": "warning", "title": "High Rain Probability", "desc": "Short-term forecast indicates high precipitation potential in next 6 hours."})
    if (aqi or 0) >= 150:
        live_alerts.append({"level": "warning", "title": "Air Quality Degraded", "desc": "Poor air quality can correlate with reduced street-level visibility and operational stress."})

    timeline_feed = [
        {"time": "Now", "event": f"Observed rain {rain_last_hour}mm/h and AQI {(aqi if aqi is not None else 'N/A')} in Delhi.", "level": "warning" if pressure_index >= 55 else "normal"},
        {"time": "+3 hrs", "event": f"Precipitation probability peaks near {max_precip_prob}%. Drain stress at {100 - capacity_for_model}%.", "level": "critical" if max_precip_prob >= 75 else "warning"},
        {"time": "+12 hrs", "event": f"Projected cumulative rainfall ~{total_rain_next_24h}mm with runoff risk {int(round((100 - permeability_for_model) * 0.8))}%.", "level": "critical" if total_rain_next_24h >= 25 else "warning"},
        {"time": "+24 hrs", "event": "Rebalance mitigation assets based on observed zone anomalies and telemetry confidence trend.", "level": "normal"},
    ]

    action_recommendations = [
        {
            "action": "Pre-position mobile pumps near known low-slope corridors.",
            "location": "Dwarka / ITO",
            "urgency": "CRITICAL" if pressure_index >= 70 else "HIGH"
        },
        {
            "action": "Initiate preventive drain desilting and inlet trash removal.",
            "location": "Outer Ring and feeder roads",
            "urgency": "HIGH" if max_precip_prob >= 60 else "MEDIUM"
        },
        {
            "action": "Enable traffic diversion plan for flood-prone intersections.",
            "location": "Primary arterial junctions",
            "urgency": "MEDIUM"
        }
    ]

    return {
        "city": "Delhi",
        "coords": {"latitude": latitude, "longitude": longitude},
        "live": {
            "temperatureC": temperature,
            "apparentTemperatureC": current_weather_data.get("apparent_temperature"),
            "humidity": humidity,
            "windSpeedKmh": wind_speed,
            "pressureMslHpa": current_weather_data.get("pressure_msl"),
            "cloudCoverPercent": current_weather_data.get("cloud_cover"),
            "visibilityM": current_weather_data.get("visibility"),
            "rainMmLastHour": rain_last_hour,
            "precipitationMmLastHour": current_weather_data.get("precipitation", 0),
            "maxPrecipProbabilityNext6H": max_precip_prob,
            "pm25": pm25,
            "pm10": pm10,
            "usAqi": aqi,
            "airQualityBand": air_quality_band,
            "totalRainNext24H": total_rain_next_24h,
            "tempMinNext24H": temp_min_24h,
            "tempMaxNext24H": temp_max_24h,
            "urbanFloodPressureIndex": pressure_index,
            "uvIndexMax": uv_index_max,
            "sunrise": sunrise,
            "sunset": sunset
        },
        "derived": {
            "drainStressPercent": 100 - capacity_for_model,
            "runoffRiskPercent": int(round((100 - permeability_for_model) * 0.8)),
            "blockageRiskPercent": blockage_index_for_model,
            "compositeConfidence": max(65, min(95, 100 - int(max_precip_prob * 0.2)))
        },
        "alerts": live_alerts,
        "liveTimeline": timeline_feed,
        "liveRecommendations": action_recommendations,
        "scenarioSeed": {
            "rainfall": rainfall_for_model,
            "waste": waste_for_model,
            "capacity": capacity_for_model,
            "slope": 2.5,
            "permeability": permeability_for_model,
            "structuralIntegrity": structural_integrity_for_model,
            "chronicBlockageIndex": blockage_index_for_model
        }
    }


# -----------------------------------
# 🧪 HEALTH CHECK
# -----------------------------------
@app.get("/")
def root():
    return {"message": "FloodX Backend Running 🚀"}
