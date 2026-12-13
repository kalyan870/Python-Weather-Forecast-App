# Skyline Weather

> A responsive weather dashboard for live conditions, air quality, hourly planning, and a seven-day outlook.

![Skyline Weather data-flow diagram](docs/images/skyline-architecture.svg)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-f1c40f?style=flat-square&logo=javascript&logoColor=222)](https://developer.mozilla.org/en-US/docs/Web/JavaScript) [![Data](https://img.shields.io/badge/Data-Open--Meteo-247ba0?style=flat-square)](https://open-meteo.com/) [![License](https://img.shields.io/badge/License-MIT-3a7d44?style=flat-square)](LICENSE)

## What you can do

- Search places worldwide or request browser location.
- Review current temperature, feels-like temperature, humidity, wind, UV, and the day's high and low.
- Scan the next 24 hours and seven days, including precipitation chances.
- See modelled air-quality readings when the separate feed is available.
- Save up to six places on this device, change units and theme, copy or speak a forecast summary.
- Check forecast conditions for a selected time as a planning aid.

## Run it locally

The app is a static HTML, CSS, and JavaScript project. No account, build step, API key, or package installation is needed.

```bash
python -m http.server 4174
```

Open <http://localhost:4174>. Browser geolocation requires permission; localhost is accepted as a secure context. You can also run `npx serve .` if Node.js is installed.

## Data and architecture

Skyline calls the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) to resolve a place, the [Forecast API](https://open-meteo.com/en/docs) for weather, and the [Air Quality API](https://open-meteo.com/en/docs/air-quality-api) for estimated air-quality values. The application does not train or claim to use an AI weather model: forecasts come from upstream numerical weather models.

Search text, coordinates, and forecast requests go to Open-Meteo. Saved places, display units, and theme are stored in this browser's local storage. There is no app server, user account, analytics service, or database in this repository. See the [architecture notes](docs/architecture.md) for the request and privacy boundaries.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | Accessible page content and controls |
| `style.css`, `finish.css` | Responsive design, themes, focus states, and reduced motion |
| `script.js` | Place search, API requests, rendering, saved places, and planner |
| `docs/architecture.md` | Data flow, privacy boundaries, and failure states |
| `SECURITY.md` | How to report a security issue |

## Important limits

Forecasts and air-quality values vary by model, time, location, and data availability. Air quality is a model estimate and can differ from local monitors. The planner is not an alert system and should not be used for emergency, severe-weather, route-safety, or medical decisions; consult local official guidance. Keep Open-Meteo attribution when redistributing the app.

## Existing hosted link

The repository's earlier [Hugging Face Space](https://huggingface.co/spaces/saragadamkalyan/weather-live-forecast) may still serve a previous build. This repository update does not deploy or change that hosted service.
