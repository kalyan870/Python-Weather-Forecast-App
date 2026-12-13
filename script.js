const API = 'https://api.open-meteo.com/v1/forecast';
const GEO = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const $ = (id) => document.getElementById(id);
const state = { place: null, data: null, air: null, unit: localStorage.getItem('skyline-unit') || 'C', favorites: JSON.parse(localStorage.getItem('skyline-favorites') || '[]') };

const weatherCodes = {
  0:['Clear sky','☀'],1:['Mainly clear','🌤'],2:['Partly cloudy','⛅'],3:['Overcast','☁'],
  45:['Fog','🌫'],48:['Depositing rime fog','🌫'],51:['Light drizzle','🌦'],53:['Drizzle','🌦'],55:['Dense drizzle','🌧'],
  56:['Freezing drizzle','🌧'],57:['Freezing drizzle','🌧'],61:['Light rain','🌦'],63:['Rain','🌧'],65:['Heavy rain','🌧'],
  66:['Freezing rain','🌧'],67:['Heavy freezing rain','🌧'],71:['Light snow','🌨'],73:['Snow','🌨'],75:['Heavy snow','❄'],77:['Snow grains','🌨'],
  80:['Rain showers','🌦'],81:['Rain showers','🌧'],82:['Heavy showers','⛈'],85:['Snow showers','🌨'],86:['Heavy snow showers','❄'],
  95:['Thunderstorm','⛈'],96:['Thunderstorm with hail','⛈'],99:['Thunderstorm with hail','⛈']
};
const getWeather = (code) => weatherCodes[code] || ['Variable conditions','☁'];
const formatTemp = (c) => `${Math.round(state.unit === 'F' ? c * 9 / 5 + 32 : c)}°`;
const dateLabel = (value, options) => new Date(value).toLocaleDateString(undefined, options);
const timeLabel = (value, options = { hour:'numeric' }) => new Date(value).toLocaleTimeString(undefined, options);

function setLoading(on) { $('loadingOverlay').classList.toggle('hidden', !on); }
function showMessage(message='') { $('searchMessage').textContent = message; }
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Weather service returned ${response.status}. Try again in a moment.`);
  return response.json();
}

async function searchPlace(query) {
  const url = `${GEO}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
  const results = await fetchJson(url);
  if (!results.results?.length) throw new Error('No matching place found. Try a nearby city or a more specific name.');
  return results.results[0];
}

async function loadPlace(place) {
  setLoading(true); showMessage('');
  state.place = place;
  try {
    const params = new URLSearchParams({
      latitude: place.latitude, longitude: place.longitude,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
      hourly: 'temperature_2m,precipitation_probability,weather_code',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max',
      timezone: 'auto', forecast_days: '7'
    });
    const [weather, air] = await Promise.all([
      fetchJson(`${API}?${params}`),
      fetchJson(`${AIR}?latitude=${place.latitude}&longitude=${place.longitude}&current=us_aqi,pm2_5&timezone=auto`).catch(() => null)
    ]);
    state.data = weather; state.air = air;
    renderWeather(); renderAir(); renderFavorites(); renderPlanDefaults();
    $('updatedAt').textContent = `Updated ${timeLabel(weather.current.time, {hour:'numeric',minute:'2-digit'})}`;
  } catch (error) {
    showMessage(error.message || 'Could not load this forecast. Check your connection and retry.');
  } finally { setLoading(false); }
}

function renderWeather() {
  const { current, daily, hourly, current_units } = state.data;
  const place = state.place;
  const [condition, symbol] = getWeather(current.weather_code);
  $('placeName').textContent = place.name;
  $('placeMeta').textContent = [place.admin1, place.country].filter(Boolean).join(' · ') || `Coordinates ${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)}`;
  $('currentSymbol').textContent = symbol;
  $('currentTemp').textContent = formatTemp(current.temperature_2m);
  $('conditionText').textContent = condition;
  $('feelsLike').textContent = `Feels like ${formatTemp(current.apparent_temperature)}`;
  $('humidity').textContent = `${Math.round(current.relative_humidity_2m)}%`;
  $('wind').textContent = `${Math.round(current.wind_speed_10m)} ${current_units.wind_speed_10m}`;
  $('uv').textContent = daily.uv_index_max?.[0] == null ? '—' : daily.uv_index_max[0].toFixed(1);
  $('highLow').textContent = `${formatTemp(daily.temperature_2m_max[0])} / ${formatTemp(daily.temperature_2m_min[0])}`;
  $('hourlyForecast').innerHTML = hourly.time.slice(0, 24).map((time, index) => {
    const [label, icon] = getWeather(hourly.weather_code[index]);
    const timeText = index === 0 ? 'Now' : timeLabel(time);
    return `<article class="hour-card" title="${label}"><div class="hour-time">${timeText}</div><div class="hour-icon">${icon}</div><div class="hour-temp">${formatTemp(hourly.temperature_2m[index])}</div><div class="hour-rain">☂ ${hourly.precipitation_probability[index] ?? 0}%</div></article>`;
  }).join('');
  const low = Math.min(...daily.temperature_2m_min.slice(0,7));
  const high = Math.max(...daily.temperature_2m_max.slice(0,7));
  const span = Math.max(1, high-low);
  $('dailyForecast').innerHTML = daily.time.slice(0,7).map((day,index) => {
    const [label, icon] = getWeather(daily.weather_code[index]);
    const left = ((daily.temperature_2m_min[index]-low)/span)*100;
    const width = Math.max(8,((daily.temperature_2m_max[index]-daily.temperature_2m_min[index])/span)*100);
    const name = index === 0 ? 'Today' : dateLabel(day,{weekday:'short'});
    return `<div class="day-row" title="${label}"><span class="day-name">${name}</span><span class="day-symbol">${icon}</span><span class="day-range">${formatTemp(daily.temperature_2m_min[index])} — ${formatTemp(daily.temperature_2m_max[index])}</span><span class="range-track"><span style="margin-left:${left}%;width:${width}%"></span></span><span class="day-rain">${daily.precipitation_probability_max[index] ?? 0}%</span></div>`;
  }).join('');
}

function renderAir() {
  const current = state.air?.current;
  if (!current || current.us_aqi == null) {
    $('aqiValue').textContent = '—'; $('aqiLabel').textContent = 'Unavailable'; $('aqiMeter').style.left = '0%';
    $('pmNote').textContent = 'The air-quality feed is unavailable for this place right now.'; return;
  }
  const aqi = Math.round(current.us_aqi);
  const labels = [[50,'Good'],[100,'Moderate'],[150,'Sensitive groups'],[200,'Unhealthy'],[300,'Very unhealthy'],[Infinity,'Hazardous']];
  const label = labels.find(([upper])=>aqi<=upper)[1];
  $('aqiValue').textContent = aqi; $('aqiLabel').textContent = label;
  $('aqiMeter').style.left = `${Math.min(96,Math.max(2,aqi/3.5))}%`;
  $('pmNote').textContent = current.pm2_5 == null ? 'US AQI model estimate.' : `PM2.5 ${Number(current.pm2_5).toFixed(1)} μg/m³ · US AQI model estimate.`;
}

function renderFavorites() {
  const host = $('favoritesList');
  if (!state.favorites.length) { host.innerHTML = '<p class="muted">Save a place for one-tap forecasts.</p>'; return; }
  host.innerHTML = state.favorites.map((place,index)=>`<div class="favorite-chip"><button type="button" data-load-favorite="${index}" aria-label="Load ${place.name}">${place.name}, ${place.country_code || place.country || ''}</button><button type="button" data-remove-favorite="${index}" aria-label="Remove ${place.name}">×</button></div>`).join('');
  host.querySelectorAll('[data-load-favorite]').forEach(button=>button.addEventListener('click',()=>loadPlace(state.favorites[Number(button.dataset.loadFavorite)])));
  host.querySelectorAll('[data-remove-favorite]').forEach(button=>button.addEventListener('click',()=>{state.favorites.splice(Number(button.dataset.removeFavorite),1);localStorage.setItem('skyline-favorites',JSON.stringify(state.favorites));renderFavorites();}));
}

function renderPlanDefaults() {
  const now = new Date();
  $('visitDate').value = now.toISOString().slice(0,10);
  $('visitTime').value = `${String((now.getHours()+1)%24).padStart(2,'0')}:00`;
}

$('searchForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = $('placeInput').value.trim(); if (!query) return;
  setLoading(true); showMessage('');
  try { await loadPlace(await searchPlace(query)); }
  catch (error) { setLoading(false); showMessage(error.message || 'Could not find that place.'); }
});
$('useLocation').addEventListener('click',()=>{
  if (!navigator.geolocation) { showMessage('Location access is not available in this browser. Search by city instead.'); return; }
  showMessage('Requesting your location…');
  navigator.geolocation.getCurrentPosition(async ({coords})=>{
    try { setLoading(true); const found=await fetchJson(`${GEO}?latitude=${coords.latitude}&longitude=${coords.longitude}&count=1&language=en&format=json`); await loadPlace(found.results?.[0] || {name:'Your location',latitude:coords.latitude,longitude:coords.longitude}); }
    catch(error){setLoading(false);showMessage(error.message || 'Could not resolve your location.');}
  },()=>showMessage('Location permission was not granted. Search a city instead.'),{timeout:10000,maximumAge:300000});
});
$('unitToggle').addEventListener('click',()=>{state.unit=state.unit==='C'?'F':'C';localStorage.setItem('skyline-unit',state.unit);$('unitToggle').textContent=`°${state.unit}`;if(state.data)renderWeather();});
$('unitToggle').textContent=`°${state.unit}`;
$('themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('skyline-theme',document.body.classList.contains('dark')?'dark':'light');});
if(localStorage.getItem('skyline-theme')==='dark')document.body.classList.add('dark');
$('favoriteButton').addEventListener('click',()=>{
  if(!state.place)return;
  if(state.favorites.some(p=>p.latitude===state.place.latitude&&p.longitude===state.place.longitude)){showMessage('This place is already saved.');return;}
  state.favorites.unshift(state.place);state.favorites=state.favorites.slice(0,6);localStorage.setItem('skyline-favorites',JSON.stringify(state.favorites));renderFavorites();showMessage('Place saved on this device.');
});
$('shareButton').addEventListener('click',async()=>{
  if(!state.place)return;
  const text=`Weather in ${state.place.name}: ${$('currentTemp').textContent}, ${$('conditionText').textContent}.`;
  try{if(navigator.share)await navigator.share({title:'Skyline forecast',text});else{await navigator.clipboard.writeText(text);showMessage('Weather summary copied.');}}catch{}
});
$('voiceButton').addEventListener('click',()=>{
  if(!state.place||!('speechSynthesis'in window)){showMessage('Voice summary is not available in this browser.');return;}
  speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(`In ${state.place.name}, it is ${$('currentTemp').textContent} and ${$('conditionText').textContent}. Feels like ${$('feelsLike').textContent.replace('Feels like ','')}.`));
});
$('plannerForm').addEventListener('submit',(event)=>{
  event.preventDefault();if(!state.data){$('planResult').textContent='Load a forecast first.';return;}
  const requested=new Date(`${$('visitDate').value}T${$('visitTime').value}`);
  const index=state.data.hourly.time.findIndex(time=>Math.abs(new Date(time)-requested)<60*60*1000);
  if(index<0){$('planResult').textContent='That time is outside the 7-day forecast window.';return;}
  const probability=state.data.hourly.precipitation_probability[index]??0;
  const code=state.data.hourly.weather_code[index];
  const thunder=code>=95;const rain=probability>=50||[63,65,80,81,82].includes(code);
  const message=thunder?'Thunderstorms are forecast nearby. Check local alerts before travelling.':rain?`Rain is likely around then (${probability}% model chance). Consider carrying rain protection.`:`No strong rain signal in this forecast (${probability}% model chance). Conditions can change.`;
  $('planResult').textContent=message;
});

renderFavorites();
document.querySelectorAll('[data-place]').forEach(button=>button.addEventListener('click',()=>{
  $('placeInput').value=button.dataset.place;
  $('searchForm').requestSubmit();
}));
const initial = new URLSearchParams(location.search).get('place');
if (initial) { $('placeInput').value=initial; searchPlace(initial).then(loadPlace).catch(error=>{showMessage(error.message);setLoading(false);}); }
