// ================= CONFIG =================
const apiKey = "YOUR_API_KEY";
let chart, map;

// ================= GET WEATHER =================
function getWeather() {
  const city = document.getElementById("city").value;

  fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`)
    .then(res => res.json())
    .then(data => {
      displayAll(data);
      checkRainAlert(data.list);
    })
    .catch(() => alert("City not found!"));
}

// ================= DISPLAY ALL =================
function displayAll(data) {
  const current = data.list[0];

  document.getElementById("location").innerText = data.city.name;
  document.getElementById("temp").innerText = current.main.temp + "°C";
  document.getElementById("desc").innerText = current.weather[0].description;
  document.getElementById("humidity").innerText = current.main.humidity;
  document.getElementById("wind").innerText = current.wind.speed;

  setWeatherBackground(current.weather[0].main);
  displayHourly(data.list);
  displayWeekly(data.list);
  drawChart(data.list);
  loadMap(data.city.coord.lat, data.city.coord.lon);
}

// ================= HOURLY FORECAST =================
function displayHourly(list) {
  const container = document.getElementById("forecast");
  container.innerHTML = "";

  list.slice(0, 8).forEach(item => {
    const hour = new Date(item.dt_txt).getHours();

    container.innerHTML += `
      <div>
        <p>${hour}:00</p>
        <p>${item.main.temp}°C</p>
      </div>
    `;
  });
}

// ================= WEEKLY FORECAST =================
function displayWeekly(list) {
  const container = document.getElementById("weekly");
  container.innerHTML = "";

  const daily = {};

  list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];
    if (!daily[date]) daily[date] = item;
  });

  Object.keys(daily).slice(0, 7).forEach(date => {
    const day = daily[date];

    container.innerHTML += `
      <div>
        <p>${new Date(date).toDateString().slice(0,3)}</p>
        <p>${day.main.temp}°C</p>
        <p>${day.weather[0].main}</p>
      </div>
    `;
  });
}

// ================= CHART =================
function drawChart(list) {
  const temps = list.slice(0, 8).map(item => item.main.temp);
  const labels = list.slice(0, 8).map(item => new Date(item.dt_txt).getHours());

  if (chart) chart.destroy();

  chart = new Chart(document.getElementById("chart"), {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Temperature",
        data: temps,
        fill: false
      }]
    }
  });
}

// ================= MAP =================
function loadMap(lat, lon) {
  if (!map) {
    map = L.map("map").setView([lat, lon], 10);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap"
    }).addTo(map);
  }

  map.setView([lat, lon], 10);
  L.marker([lat, lon]).addTo(map);
}

// ================= THEME =================
function toggleTheme() {
  document.body.classList.toggle("dark");
}

// ================= VOICE SEARCH =================
function startVoice() {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.start();

  recognition.onresult = (event) => {
    const city = event.results[0][0].transcript;
    document.getElementById("city").value = city;
    getWeather();
  };
}

// ================= GEOLOCATION =================
navigator.geolocation.getCurrentPosition(pos => {
  const lat = pos.coords.latitude;
  const lon = pos.coords.longitude;

  fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
    .then(res => res.json())
    .then(displayAll);
});

// ================= BACKGROUND =================
function setWeatherBackground(condition) {
  const body = document.body;

  if (condition.includes("Clear")) {
    body.style.backgroundImage = "url('https://images.unsplash.com/photo-1501973801540-537f08ccae7b')";
  } else if (condition.includes("Cloud")) {
    body.style.backgroundImage = "url('https://images.unsplash.com/photo-1499346030926-9a72daac6c63')";
  } else if (condition.includes("Rain")) {
    body.style.backgroundImage = "url('https://images.unsplash.com/photo-1501696461445-2b3c38c3e3c0')";
  } else if (condition.includes("Snow")) {
    body.style.backgroundImage = "url('https://images.unsplash.com/photo-1608889175123-8ee362201f7d')";
  } else {
    body.style.background = "linear-gradient(to right, #4facfe, #00f2fe)";
  }
}

// ================= RAIN ALERT =================
function checkRainAlert(list) {
  const rainSoon = list.slice(0, 8).some(item =>
    item.weather[0].main.toLowerCase().includes("rain")
  );

  if (rainSoon) {
    alert("🌧 Rain expected in next few hours!");
  }
}

// ================= AUTO REFRESH =================
setInterval(() => {
  const city = document.getElementById("city").value;
  if (city) getWeather();
}, 600000);