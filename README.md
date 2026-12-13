# Skyline — Live Forecast

<p align="center"><strong>A responsive weather dashboard for current conditions, air quality, hourly planning and a seven-day outlook.</strong></p>

[![GitHub repository](https://img.shields.io/badge/GitHub-Python--Weather--Forecast--App-181717?style=flat-square&logo=github)](https://github.com/kalyan870/Python-Weather-Forecast-App) [![Primary language](https://img.shields.io/badge/Primary%20language-JavaScript-2563eb?style=flat-square)](https://github.com/kalyan870/Python-Weather-Forecast-App)

**Existing hosted link:** [Hugging Face Space](https://huggingface.co/spaces/saragadamkalyan/weather-live-forecast). Its deployment may still show the previous build until separately updated.

## What it does

- Searches worldwide locations or requests browser geolocation.
- Shows current conditions, apparent temperature, humidity, wind and the day's UV maximum.
- Renders the next 24 hours and a seven-day forecast, including precipitation chance.
- Adds air-quality estimates when that feed is available.
- Saves favourite places locally, changes temperature units, and supports share and speech features.
- Checks forecast conditions for a chosen time as a planning hint, not a safety guarantee.

## Data and implementation

Uses the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api), [Forecast API](https://open-meteo.com/en/docs) and [Air Quality API](https://open-meteo.com/en/docs/air-quality-api). Weather comes from numerical weather models; this application does not train or claim to use an AI prediction model. Browser API requests require no embedded API key.

Search terms and forecast requests are sent to Open-Meteo. Favourite places and interface preferences stay in this browser's local storage. No account or application server is included.

## Run locally

Requires Python 3 or Node.js for a static server. From the repository root:

```bash
python -m http.server 4174
```

Open <http://localhost:4174>. Browser geolocation needs permission; localhost is supported as a secure context.

## Project files

- `index.html` — accessible page structure and content
- `style.css` — responsive light and dark interface
- `script.js` — geocoding, forecast requests, rendering, saved places and planning helper
- `SECURITY.md` — security reporting guidance
- [Architecture notes](docs/architecture.md) · [Architecture diagram (SVG)](docs/images/python-weather-forecast-app-architecture.svg)

## Boundaries

Weather and air-quality values depend on upstream model availability and location resolution. Do not rely on the planning helper for emergencies, severe weather or route safety; consult local official alerts. Open-Meteo provides the forecast and air-quality data; retain appropriate attribution when redistributing this app.
