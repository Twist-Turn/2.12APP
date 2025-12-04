
# Crop Variety / Breeding Recommendation Engine (Flask prototype)

Feature 12 prototype: provides variety recommendations based on crop, climate, soil, genetic hints, and user preferences.
This lightweight demo uses synthetic data and simple model stubs to illustrate the architecture and UI.

## Features
- API endpoints:
  - `/api/varieties` — list of candidate varieties and genetic profiles (synthetic)
  - `/api/recommend` — POST endpoint to request variety recommendations (inputs: crop, preferred varieties, location)
  - `/api/history` — historical yield comparison and simulated BrAPI genetic summaries
- Interactive dashboard with charts showing expected yield, resistance, and suitability scores.
- Model stubs: Graph Neural Network placeholder, MuZero-like RL planner, Multimodal Transformer stub.
- Dockerfile for container deployment.

## Run locally
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
# Open http://127.0.0.1:5000
```

## Production notes
Replace synthetic feeds with Open-Meteo, Copernicus, real historical yield datasets, and BrAPI endpoints. Implement GNN + RL + multimodal Transformer according to the architecture described in the feature spec.
