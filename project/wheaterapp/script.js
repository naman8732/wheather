const form = document.querySelector("#city-form");
const input = document.querySelector("#city-input");
const statusEl = document.querySelector("#status");
const card = document.querySelector("#weather-card");
const cityNameEl = document.querySelector("#city-name");
const descriptionEl = document.querySelector("#weather-description");
const tempEl = document.querySelector("#temperature");
const windEl = document.querySelector("#wind");
const updatedEl = document.querySelector("#updated");
const errorTemplate = document.querySelector("#error-template");

const formatTemp = c => `${c.toFixed(1)}°C`;
const formatWind = (speed, direction) => `${speed.toFixed(1)} m/s @ ${Math.round(direction)}°`;

const setStatus = (message, type = "info") => {
  statusEl.textContent = message;
  statusEl.className = type;
};

const showError = message => {
  const node = errorTemplate.content.firstElementChild.cloneNode(true);
  node.textContent = message;
  statusEl.innerHTML = "";
  statusEl.append(node);
};

const fetchWeather = async city => {
  setStatus(`Looking up "${city}"...`);
  card.classList.add("hidden");

  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );

  if (!geoRes.ok) throw new Error("Unable to contact geocoding service.");
  const geoData = await geoRes.json();

  if (!geoData.results?.length) {
    throw new Error("City not found. Try a larger city or different spelling.");
  }

  const location = geoData.results[0];
  const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
  weatherUrl.searchParams.set("latitude", location.latitude);
  weatherUrl.searchParams.set("longitude", location.longitude);
  weatherUrl.searchParams.set("current_weather", "true");
  weatherUrl.searchParams.set("timezone", "auto");

  const weatherRes = await fetch(weatherUrl);
  if (!weatherRes.ok) throw new Error("Unable to fetch weather right now.");
  const weatherData = await weatherRes.json();

  if (!weatherData.current_weather) throw new Error("Current weather unavailable for this location.");

  return { location, weather: weatherData.current_weather };
};

form.addEventListener("submit", async event => {
  event.preventDefault();
  const city = input.value.trim();
  if (!city) return;

  try {
    setStatus("Fetching latest weather…");
    const { location, weather } = await fetchWeather(city);

    cityNameEl.textContent = `${location.name}, ${location.country_code}`;
    descriptionEl.textContent = `Latitude ${location.latitude.toFixed(2)}, Longitude ${location.longitude.toFixed(2)}`;
    tempEl.textContent = formatTemp(weather.temperature);
    windEl.textContent = formatWind(weather.windspeed, weather.winddirection);
    updatedEl.textContent = new Date(weather.time).toLocaleString();

    card.classList.remove("hidden");
    statusEl.textContent = "";
  } catch (error) {
    console.error(error);
    showError(error.message || "Something went wrong.");
  }
});

