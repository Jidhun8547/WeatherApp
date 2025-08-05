const apiKey = "*********"; //  OpenWeatherMap API key
const searchBtn = document.getElementById("search");
const inputBox = document.getElementById("input");
const suggestionsDropdown = document.getElementById("suggestions");

// DOM elements to update
const cityElem = document.getElementById("city");
const temperatureElem = document.getElementById("temperature");
const cloudsElem = document.getElementById("clouds");
const weatherIcon = document.getElementById("img");
const templistElem = document.querySelector(".templist");
const weekForecastElem = document.querySelector(".weekF");

// Autocomplete variables
let currentSuggestions = [];
let selectedSuggestionIndex = -1;
let searchTimeout;

// Add loading indicator
function showLoading() {
    cityElem.textContent = "Loading...";
    temperatureElem.textContent = "-- °C";
    cloudsElem.textContent = "Loading weather data...";
}

// Input event listener for autocomplete
inputBox.addEventListener("input", (e) => {
    const query = e.target.value.trim();
    
    // Clear previous timeout
    clearTimeout(searchTimeout);
    
    if (query.length >= 2) {
        // Debounce the search to avoid too many API calls
        searchTimeout = setTimeout(() => {
            fetchCitySuggestions(query);
        }, 300);
    } else {
        hideSuggestions();
    }
});

// Handle keyboard navigation in suggestions
inputBox.addEventListener("keydown", (e) => {
    if (suggestionsDropdown.style.display === "block" || suggestionsDropdown.classList.contains("show")) {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, currentSuggestions.length - 1);
            highlightSuggestion();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
            highlightSuggestion();
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (selectedSuggestionIndex >= 0) {
                selectSuggestion(currentSuggestions[selectedSuggestionIndex]);
            } else {
                const city = inputBox.value.trim();
                if (city) {
                    hideSuggestions();
                    showLoading();
                    fetchWeather(city);
                }
            }
        } else if (e.key === "Escape") {
            hideSuggestions();
        }
    } else if (e.key === "Enter") {
        const city = inputBox.value.trim();
        if (city) {
            showLoading();
            fetchWeather(city);
        } else {
            alert("Please enter a city name");
        }
    }
});

// Search button event listener
searchBtn.addEventListener("click", () => {
    const city = inputBox.value.trim();
    if (city) {
        hideSuggestions();
        showLoading();
        fetchWeather(city);
    } else {
        alert("Please enter a city name");
    }
});

// Hide suggestions when clicking outside
document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-container")) {
        hideSuggestions();
    }
});

// Fetch city suggestions using OpenWeatherMap Geocoding API
async function fetchCitySuggestions(query) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`
        );
        const data = await response.json();
        
        if (data && data.length > 0) {
            currentSuggestions = data;
            displaySuggestions(data);
        } else {
            hideSuggestions();
        }
    } catch (error) {
        console.error("Error fetching city suggestions:", error);
        hideSuggestions();
    }
}

// Display suggestions in dropdown
function displaySuggestions(suggestions) {
    selectedSuggestionIndex = -1;
    
    const suggestionsHTML = suggestions.map((city, index) => {
        const cityName = city.name;
        const countryName = city.country;
        const stateName = city.state ? `, ${city.state}` : '';
        
        return `
            <div class="suggestion-item" data-index="${index}">
                <span class="city-name">${cityName}</span>
                <span class="country-name">${stateName}, ${countryName}</span>
            </div>
        `;
    }).join('');
    
    suggestionsDropdown.innerHTML = suggestionsHTML;
    suggestionsDropdown.classList.add("show");
    
    // Add click event listeners to suggestion items
    const suggestionItems = suggestionsDropdown.querySelectorAll('.suggestion-item');
    suggestionItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            selectSuggestion(suggestions[index]);
        });
        
        item.addEventListener('mouseenter', () => {
            selectedSuggestionIndex = index;
            highlightSuggestion();
        });
    });
}

// Hide suggestions dropdown
function hideSuggestions() {
    suggestionsDropdown.classList.remove("show");
    suggestionsDropdown.innerHTML = '';
    currentSuggestions = [];
    selectedSuggestionIndex = -1;
}

// Highlight selected suggestion
function highlightSuggestion() {
    const suggestionItems = suggestionsDropdown.querySelectorAll('.suggestion-item');
    suggestionItems.forEach((item, index) => {
        if (index === selectedSuggestionIndex) {
            item.classList.add('highlighted');
        } else {
            item.classList.remove('highlighted');
        }
    });
}

// Select a suggestion
function selectSuggestion(cityData) {
    const cityName = cityData.name;
    const stateName = cityData.state ? `, ${cityData.state}` : '';
    const countryName = cityData.country;
    
    inputBox.value = `${cityName}${stateName}, ${countryName}`;
    hideSuggestions();
    showLoading();
    fetchWeather(cityName);
}

async function fetchWeather(city) {
    try {
        // Current Weather
        const weatherRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        const weatherData = await weatherRes.json();

        if (weatherData.cod !== 200) {
            alert(`Error: ${weatherData.message || "City not found"}`);
            // Reset to default values
            cityElem.textContent = "City not found";
            temperatureElem.textContent = "-- °C";
            cloudsElem.textContent = "No data available";
            return;
        }

        const { name, sys, main, weather } = weatherData;

        // Update current weather
        cityElem.textContent = `${name}, ${sys.country}`;
        temperatureElem.textContent = `${Math.round(main.temp)} °C`;
        cloudsElem.textContent = weather[0].description.charAt(0).toUpperCase() + weather[0].description.slice(1);
        weatherIcon.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
        weatherIcon.alt = weather[0].description;

        // Forecast
        const forecastRes = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
        );
        const forecastData = await forecastRes.json();

        if (forecastData.cod !== "200") {
            console.error("Forecast data error:", forecastData.message);
            return;
        }

        updateHourlyForecast(forecastData.list);
        updateDailyForecast(forecastData.list);
        
        // Clear input after successful search
        inputBox.value = "";
        
    } catch (error) {
        console.error("Error fetching weather:", error);
        alert("Failed to fetch weather data. Please check your internet connection and try again.");
        
        // Reset to error state
        cityElem.textContent = "Error loading data";
        temperatureElem.textContent = "-- °C";
        cloudsElem.textContent = "Connection error";
    }
}

function updateHourlyForecast(list) {
    if (!list || list.length === 0) {
        templistElem.innerHTML = "<p>No forecast data available</p>";
        return;
    }

    templistElem.innerHTML = "";
    
    // Show next 5 entries (3-hour intervals)
    const maxItems = Math.min(5, list.length);
    
    for (let i = 0; i < maxItems; i++) {
        const item = list[i];
        if (!item) continue;
        
        const time = new Date(item.dt_txt).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
        const temp = `${Math.round(item.main.temp_max)}°C / ${Math.round(item.main.temp_min)}°C`;
        const desc = item.weather[0].description.charAt(0).toUpperCase() + item.weather[0].description.slice(1);

        const nextDiv = document.createElement('div');
        nextDiv.className = 'next';
        nextDiv.innerHTML = `
            <div>
                <p class="time">${time}</p>
                <p>${temp}</p>
            </div>
            <p class="desc">${desc}</p>
        `;
        
        templistElem.appendChild(nextDiv);
    }
}

function updateDailyForecast(list) {
    if (!list || list.length === 0) {
        weekForecastElem.innerHTML = "<p>No forecast data available</p>";
        return;
    }

    weekForecastElem.innerHTML = "";

    // Group forecasts by day
    const dailyForecasts = {};
    
    list.forEach(item => {
        const date = new Date(item.dt_txt).toDateString();
        if (!dailyForecasts[date]) {
            dailyForecasts[date] = [];
        }
        dailyForecasts[date].push(item);
    });

    // Get first 4 days (excluding today)
    const days = Object.keys(dailyForecasts).slice(1, 5);
    
    days.forEach(day => {
        const dayForecasts = dailyForecasts[day];
        if (!dayForecasts || dayForecasts.length === 0) return;
        
        // Find min and max temperatures for the day
        let minTemp = Math.min(...dayForecasts.map(f => f.main.temp_min));
        let maxTemp = Math.max(...dayForecasts.map(f => f.main.temp_max));
        
        // Use the most common weather condition for the day
        const weatherConditions = dayForecasts.map(f => f.weather[0].description);
        const mostCommonWeather = weatherConditions.sort((a, b) =>
            weatherConditions.filter(v => v === a).length - weatherConditions.filter(v => v === b).length
        ).pop();

        const temp = `${Math.round(maxTemp)}°C / ${Math.round(minTemp)}°C`;
        const desc = mostCommonWeather.charAt(0).toUpperCase() + mostCommonWeather.slice(1);

        const dayDiv = document.createElement('div');
        dayDiv.className = 'dayF';
        dayDiv.innerHTML = `
            <p class="date">${day}</p>
            <p>${temp}</p>
            <p class="desc">${desc}</p>
        `;
        
        weekForecastElem.appendChild(dayDiv);
    });
}

// Initialize with default city when page loads
document.addEventListener('DOMContentLoaded', () => {
    showLoading();
    fetchWeather("Delhi");
});

// Optional: Add geolocation support
function getCurrentLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetchWeatherByCoords(latitude, longitude);
            },
            (error) => {
                console.error("Geolocation error:", error);
                alert("Unable to get your location. Please search for a city manually.");
            }
        );
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}

async function fetchWeatherByCoords(lat, lon) {
    try {
        showLoading();
        
        const weatherRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );
        const weatherData = await weatherRes.json();

        if (weatherData.cod !== 200) {
            alert("Unable to get weather for current location");
            return;
        }

        const city = weatherData.name;
        fetchWeather(city);
        
    } catch (error) {
        console.error("Error fetching weather by coordinates:", error);
        alert("Failed to get weather for current location");
    }
}

