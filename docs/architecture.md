# Skyline Weather: architecture and data boundaries

Skyline is a browser-only weather dashboard. Its app code runs in the user's browser and calls public Open-Meteo APIs directly. There is no application server, database, authentication, account system, or server-side storage in this repository.

![Data flow for Skyline Weather](images/skyline-architecture.svg)

## Request flow

1. A visitor enters a place or chooses browser geolocation.
2. Place search uses the Open-Meteo Geocoding API; geolocation coordinates are reverse-resolved when possible.
3. The selected coordinates request current conditions, hourly and daily forecast data from the Forecast API. A parallel request asks the Air Quality API for its current estimate.
4. The page renders available data. If the air-quality feed fails, weather can still render without it; search, forecast, and location failures show recovery guidance.
5. Saved places, temperature unit, and theme live in browser local storage only.

## Data sent and stored

- Open-Meteo receives typed place names for geocoding, or coordinates when a location-based request is made, plus coordinates for forecast and air-quality queries.
- This app stores saved place names and coordinates, the selected temperature unit, and the selected theme in local storage on the current device.
- Weather output is not cached by an application server. Journal data, accounts, and user profiles are not collected by this project.

## Service states

- **Loading:** an overlay signals an active lookup; the last screen is visually de-emphasized.
- **Empty:** the initial page asks for a place and exposes sample city searches.
- **Error:** failed lookup reports the issue and suggests another city or retry.
- **Partial:** the forecast remains usable if air-quality data is unavailable.
- **Success:** current, hourly, and daily readings render with an update time.
- **Permission:** browser location is requested only after the visitor selects the location button; denial offers city search.

## Safety and limitations

Forecasts and air-quality values are upstream model estimates, not guarantees or local monitor readings. The time planner only summarizes the forecast's rain and thunderstorm signals; it is not an emergency alert or route-safety service. Consult official local sources for decisions involving severe conditions.

## External API documentation

- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)
- [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
