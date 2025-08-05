# 🌤️ Weather App

A modern, responsive weather application with smart city search and real-time weather data.

## ✨ Features

- **Real-time Weather Data**: Current weather and 5-day forecast
- **Smart Autocomplete**: City suggestions with keyboard navigation
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Glassmorphism effects and smooth animations
- **Error Handling**: User-friendly error messages
- **Geolocation Support**: Optional location-based weather

## 🛠️ Technologies Used

- **HTML5**: Semantic structure
- **CSS3**: Modern styling with Grid, Flexbox, and animations
- **JavaScript ES6+**: Vanilla JavaScript with modules
- **OpenWeatherMap API**: Weather data and geocoding

## 🚀 Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/weather-app.git
cd weather-app
```

### 2. Get API Key
1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Get your API key from the dashboard


1. Copy `config.example.js` to `config.js`:
   ```bash
   cp config.example.js config.js
   ```
2. Open `config.js` and replace `YOUR_OPENWEATHERMAP_API_KEY_HERE` with your actual API key

### 3. Run the Application
- Open `weather.html` in your browser

  

## 📂 Project Structure

```
weather-app/
├── weather.html          # Main HTML file
├── weather.css           # Styles and animations
├── weather.js            # Main JavaScript logic
├── config.js            # API configuration (not in git)
├── config.example.js    # Template for API config
├── .gitignore          # Git ignore rules
├── README.md           # This file
└── image/              # Images folder
    ├── kerala.jpg      # Background image
    └── weather.png     # Default weather icon
```


## 🎨 Features Overview

### Current Weather
- City name and country
- Current temperature
- Weather description
- Weather icon

### Forecast
- **Hourly**: Next 5 time periods (3-hour intervals)
- **Daily**: Next 4 days with min/max temperatures

### Smart Search
- Type-ahead city suggestions
- Keyboard navigation (↑↓ Enter Esc)
- Error prevention for spelling mistakes

## 📱 Responsive Design

- **Desktop**: Full layout with sidebar
- **Tablet**: Stacked layout
- **Mobile**: Single column layout

