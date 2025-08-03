const apiKey = '2222339d76f6d34962af0602197334fd'; // Replace with your OpenWeatherMap API key

function searchCity() {
  const city = document.getElementById('cityInput').value.trim();
  if (city) {
    fetchWeather(city);
  } else {
    alert("Please enter a city name.");
  }
}

function fetchWeather(city) {
  const currentURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}`;

  Promise.all([
    fetch(currentURL),
    fetch(forecastURL)
  ])
    .then(responses => Promise.all(responses.map(r => r.json())))
    .then(([currentData, forecastData]) => {
      updateCurrentWeather(currentData);
      updateForecast(forecastData);
    })
    .catch(error => {
      console.error(error);
      alert("City not found or API error.");
    });
}

function updateCurrentWeather(data) {
  document.getElementById('location').textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById('condition').textContent = data.weather[0].description;
  document.getElementById('temperature').textContent = `${(data.main.temp - 273.15).toFixed(1)}°C`;
  document.getElementById('icon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  document.getElementById('wind').textContent = data.wind.speed;
  document.getElementById('humidity').textContent = data.main.humidity;
  document.getElementById('pressure').textContent = data.main.pressure;
}

function updateForecast(data) {
  const forecastEl = document.getElementById('forecast');
  forecastEl.innerHTML = '';

  const dailyData = {};
  data.list.forEach(item => {
    const date = new Date(item.dt_txt);
    const day = date.toLocaleDateString('en-US', { weekday: 'short' });

    if (!dailyData[day] && date.getHours() === 12) {
      dailyData[day] = item;
    }
  });

  Object.entries(dailyData).slice(0, 5).forEach(([day, forecast]) => {
    const icon = forecast.weather[0].icon;
    const temp = (forecast.main.temp - 273.15).toFixed(0);

    forecastEl.innerHTML += `
      <div class="forecast-day">
        <div>${day}</div>
        <img src="https://openweathermap.org/img/wn/${icon}.png" alt="">
        <div>${temp}°C</div>
      </div>
    `;
  });
}

// Auto-location on load
navigator.geolocation.getCurrentPosition(
  pos => {
    const { latitude, longitude } = pos.coords;
    const currentURL = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}`;

    Promise.all([fetch(currentURL), fetch(forecastURL)])
      .then(responses => Promise.all(responses.map(r => r.json())))
      .then(([currentData, forecastData]) => {
        updateCurrentWeather(currentData);
        updateForecast(forecastData);
      })
      .catch(() => {
        fetchWeather('Berlin'); // Fallback
      });
  },
  err => {
    console.warn("Geolocation blocked. Using fallback.");
    fetchWeather('Berlin');
  }
);
