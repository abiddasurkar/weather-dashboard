import React, { useState, useEffect } from 'react';
import { 
  Cloud, CloudRain, Wind, Droplets, Eye, Gauge, Sunrise, Sunset, 
  MapPin, Search, Loader2, AlertCircle, TrendingUp, TrendingDown, 
  Calendar, Clock, RefreshCw, Navigation, Thermometer, Waves,
  CloudDrizzle, CloudSnow, CloudLightning, Sun, Moon, Activity,
  Zap, SunDim, TreePine, ThermometerSun, WavesIcon, Mountain,
  BarChart3, Satellite, Compass, WindIcon, Droplet, CloudFog
} from 'lucide-react';

// Import ALL functions from services.js
import { 
  getWeather, 
  getWeatherByCoords,
  getAirQuality,
  searchCity,
  processDailyForecasts,
  getHourlyForecast,
  getWeatherIcon,
  getWeatherDescription,
  getWeatherMain,
  getSolarRadiation,
  get15MinutelyForecast,
  getSoilMoistureData,
  getEvapotranspirationData,
  getVisibilityData,
  getSevereWeatherRisk,
  getPlantStressData,
  getWeatherPressureLevels,
  getWeatherMultipleLocations,
  getWeatherTimeRange,
  getSeaWeatherData,
  process15MinutelyForecast,
  convertTemperature,
  windDegreeToCompass,
  interpretCAPE,
  interpretVPD,
  interpretSoilMoisture,
  testAllEnhancedAPIs
} from './services';

const WeatherApp = () => {
  // State Management
  const [searchQuery, setSearchQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('hourly');
  const [airQuality, setAirQuality] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [citySearchResults, setCitySearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  
  // Enhanced Features State
  const [solarData, setSolarData] = useState(null);
  const [minutelyData, setMinutelyData] = useState([]);
  const [soilData, setSoilData] = useState(null);
  const [evapotranspirationData, setEvapotranspirationData] = useState(null);
  const [visibilityData, setVisibilityData] = useState(null);
  const [severeWeatherData, setSevereWeatherData] = useState(null);
  const [plantStressData, setPlantStressData] = useState(null);
  const [pressureLevelData, setPressureLevelData] = useState(null);
  const [seaWeatherData, setSeaWeatherData] = useState(null);
  const [activeFeature, setActiveFeature] = useState('current');
  const [temperatureUnit, setTemperatureUnit] = useState('celsius');

  // Load default weather on mount
  useEffect(() => {
    fetchWeatherData('London');
  }, []);

  // Debounced city search
  useEffect(() => {
    const delaySearch = setTimeout(() => {
      if (searchQuery.length >= 3) {
        handleCitySearch();
      } else {
        setCitySearchResults([]);
        setShowSearchDropdown(false);
      }
    }, 500);

    return () => clearTimeout(delaySearch);
  }, [searchQuery]);

  // City Search Handler
  const handleCitySearch = async () => {
    try {
      console.log('🔍 Searching cities for:', searchQuery);
      const results = await searchCity(searchQuery, 5);
      setCitySearchResults(results || []);
      setShowSearchDropdown(results && results.length > 0);
      console.log('📍 Found cities:', results);
    } catch (err) {
      console.error('❌ City search error:', err);
    }
  };

  // Select city from dropdown
  const handleCitySelect = (city) => {
    console.log('✅ Selected city:', city);
    setSearchQuery('');
    setCitySearchResults([]);
    setShowSearchDropdown(false);
    fetchWeatherByCity(city.name);
  };

  // Get User's Current Location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          console.log('📍 Got current location:', latitude, longitude);
          setCurrentLocation({ latitude, longitude });
          fetchWeatherByCoordinates(latitude, longitude);
        },
        (error) => {
          console.error('❌ Geolocation error:', error);
          setError('Unable to get your location. Please search for a city.');
          setLoading(false);
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  };

  // Fetch weather by city name
  const fetchWeatherByCity = async (cityName) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🌍 Fetching weather for city:', cityName);
      
      const weatherData = await getWeather(cityName);
      console.log('✅ Weather data received:', weatherData);
      
      processWeatherData(weatherData);

    } catch (err) {
      console.error('❌ Error fetching weather:', err);
      setError(err.message || 'Failed to fetch weather data');
      setLoading(false);
    }
  };

  // Fetch weather by coordinates
  const fetchWeatherByCoordinates = async (lat, lon) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('📍 Fetching weather for coordinates:', lat, lon);
      
      const weatherData = await getWeatherByCoords(lat, lon);
      console.log('✅ Weather data received:', weatherData);
      
      weatherData.name = weatherData.name || 'Current Location';
      processWeatherData(weatherData);

    } catch (err) {
      console.error('❌ Error fetching weather:', err);
      setError(err.message || 'Failed to fetch weather data');
      setLoading(false);
    }
  };

  // Fetch enhanced weather data
  const fetchEnhancedData = async (lat, lon) => {
    try {
      console.log('🚀 Fetching enhanced weather data...');
      
      // Solar Radiation Data
      const solar = await getSolarRadiation(lat, lon);
      setSolarData(solar);
      
      // 15-Minutely Forecast
      const minutely = await get15MinutelyForecast(lat, lon);
      const processedMinutely = process15MinutelyForecast(minutely, 360);
      setMinutelyData(processedMinutely);
      
      // Soil Data
      const soil = await getSoilMoistureData(lat, lon);
      setSoilData(soil);
      
      // Evapotranspiration Data
      const evapo = await getEvapotranspirationData(lat, lon);
      setEvapotranspirationData(evapo);
      
      // Visibility Data
      const visibility = await getVisibilityData(lat, lon);
      setVisibilityData(visibility);
      
      // Severe Weather Data
      const severe = await getSevereWeatherRisk(lat, lon);
      setSevereWeatherData(severe);
      
      // Plant Stress Data
      const plantStress = await getPlantStressData(lat, lon);
      setPlantStressData(plantStress);
      
      // Pressure Level Data
      const pressure = await getWeatherPressureLevels(lat, lon);
      setPressureLevelData(pressure);
      
      // Sea Weather Data (if applicable)
      try {
        const seaWeather = await getSeaWeatherData(lat, lon);
        setSeaWeatherData(seaWeather);
      } catch (e) {
        console.warn('Sea weather data not available:', e.message);
      }
      
    } catch (err) {
      console.warn('⚠️ Some enhanced features not available:', err.message);
    }
  };

  // Main fetch function
  const fetchWeatherData = (city) => {
    fetchWeatherByCity(city);
  };

  // Process all weather data
  const processWeatherData = async (weatherData) => {
    try {
      setWeather(weatherData);

      // Process hourly forecast using service function
      if (weatherData.hourly) {
        const hourly = getHourlyForecast(weatherData, 24);
        setHourlyData(hourly);
        console.log('⏰ Hourly forecast:', hourly.length, 'items');
      }

      // Process daily forecast using service function
      if (weatherData.daily) {
        const daily = processDailyForecasts(weatherData);
        setDailyData(daily);
        console.log('📅 Daily forecast:', daily.length, 'days');
      }

      // Fetch air quality data
      if (weatherData.coord || (weatherData.latitude && weatherData.longitude)) {
        try {
          const lat = weatherData.coord?.lat || weatherData.latitude;
          const lon = weatherData.coord?.lon || weatherData.longitude;
          const airData = await getAirQuality(lat, lon);
          setAirQuality(airData);
          console.log('💨 Air quality:', airData);
        } catch (err) {
          console.warn('⚠️ Air quality not available:', err);
          setAirQuality(null);
        }
      }

      // Fetch enhanced data if coordinates available
      const lat = weatherData.coord?.lat || weatherData.latitude;
      const lon = weatherData.coord?.lon || weatherData.longitude;
      if (lat && lon) {
        await fetchEnhancedData(lat, lon);
      }

      setLoading(false);
    } catch (err) {
      console.error('❌ Error processing weather data:', err);
      setError('Failed to process weather data');
      setLoading(false);
    }
  };

  // Refresh current weather
  const handleRefresh = () => {
    if (weather && weather.name) {
      fetchWeatherData(weather.name);
    }
  };

  // Toggle temperature unit
  const toggleTemperatureUnit = () => {
    setTemperatureUnit(prev => prev === 'celsius' ? 'fahrenheit' : 'celsius');
  };

  // Format temperature based on unit
  const formatTemperature = (celsius) => {
    if (temperatureUnit === 'fahrenheit') {
      return convertTemperature(celsius, 'fahrenheit');
    }
    return celsius;
  };

  // Format time helper
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Format date helper
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Get wind direction from degrees
  const getWindDirection = (deg) => {
    if (!deg && deg !== 0) return 'N/A';
    return windDegreeToCompass(deg);
  };

  // Get AQI label and color
  const getAQIInfo = (aqi) => {
    if (!aqi) return { label: 'N/A', color: 'bg-gray-100', textColor: 'text-gray-600' };
    if (aqi <= 50) return { label: 'Good', color: 'bg-green-100', textColor: 'text-green-600' };
    if (aqi <= 100) return { label: 'Moderate', color: 'bg-yellow-100', textColor: 'text-yellow-600' };
    if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', color: 'bg-orange-100', textColor: 'text-orange-600' };
    if (aqi <= 200) return { label: 'Unhealthy', color: 'bg-red-100', textColor: 'text-red-600' };
    if (aqi <= 300) return { label: 'Very Unhealthy', color: 'bg-purple-100', textColor: 'text-purple-600' };
    return { label: 'Hazardous', color: 'bg-red-200', textColor: 'text-red-700' };
  };

  // Get weather emoji icon
  const getWeatherEmoji = (weatherCode, isDay = true) => {
    if (weatherCode === 0) return isDay ? '☀️' : '🌙';
    if ([1, 2].includes(weatherCode)) return isDay ? '⛅' : '☁️';
    if (weatherCode === 3) return '☁️';
    if ([45, 48].includes(weatherCode)) return '🌫️';
    if ([51, 53, 55, 56, 57].includes(weatherCode)) return '🌦️';
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)) return '🌧️';
    if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) return '❄️';
    if ([95, 96, 99].includes(weatherCode)) return '⛈️';
    return '☀️';
  };

  // Enhanced Features Components
  const renderSolarRadiation = () => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
        <SunDim className="w-8 h-8 text-yellow-500" />
        Solar Radiation Data
      </h3>
      
      {solarData?.hourly && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <SunDim className="w-6 h-6 text-yellow-600" />
              <span className="text-gray-700 font-semibold">Shortwave Radiation</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {solarData.hourly.shortwave_radiation?.[0]?.toFixed(1) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">W/m²</p>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Zap className="w-6 h-6 text-orange-600" />
              <span className="text-gray-700 font-semibold">Direct Radiation</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {solarData.hourly.direct_radiation?.[0]?.toFixed(1) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">W/m²</p>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Cloud className="w-6 h-6 text-blue-600" />
              <span className="text-gray-700 font-semibold">Diffuse Radiation</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {solarData.hourly.diffuse_radiation?.[0]?.toFixed(1) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">W/m²</p>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Satellite className="w-6 h-6 text-green-600" />
              <span className="text-gray-700 font-semibold">Global Tilted</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {solarData.hourly.global_tilted_irradiance?.[0]?.toFixed(1) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">W/m²</p>
          </div>
        </div>
      )}
    </div>
  );

  const renderSoilMoisture = () => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
        <TreePine className="w-8 h-8 text-green-500" />
        Soil Conditions
      </h3>
      
      {soilData?.hourly && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Soil Temperature */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <ThermometerSun className="w-5 h-5" />
              Soil Temperature
            </h4>
            <div className="space-y-3">
              {soilData.hourly.soil_temperature && Object.entries(soilData.hourly.soil_temperature).map(([depth, temps]) => (
                <div key={depth} className="flex justify-between items-center">
                  <span className="text-gray-600 capitalize">{depth.replace(/_/g, ' ')}</span>
                  <span className="font-bold text-gray-800">
                    {temps?.[0]?.toFixed(1) || 'N/A'}°C
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Soil Moisture */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Droplet className="w-5 h-5" />
              Soil Moisture
            </h4>
            <div className="space-y-3">
              {soilData.hourly.soil_moisture && Object.entries(soilData.hourly.soil_moisture).map(([layer, moisture]) => (
                <div key={layer} className="flex justify-between items-center">
                  <span className="text-gray-600 capitalize">{layer.replace(/_/g, ' ')}</span>
                  <span className="font-bold text-gray-800">
                    {moisture?.[0]?.toFixed(3) || 'N/A'} m³/m³
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderSevereWeather = () => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
        <CloudLightning className="w-8 h-8 text-purple-500" />
        Severe Weather Risk
      </h3>
      
      {severeWeatherData?.hourly && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Convective Potential</h4>
            {severeWeatherData.hourly.cape?.[0] && (
              <div className="text-center">
                <p className="text-4xl font-bold text-gray-800 mb-2">
                  {severeWeatherData.hourly.cape[0].toFixed(0)}
                </p>
                <p className="text-lg text-gray-600">J/kg CAPE</p>
                <div className="mt-3 p-3 bg-white rounded-xl">
                  <p className="text-sm font-semibold text-gray-700">
                    {interpretCAPE(severeWeatherData.hourly.cape[0]).level}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {interpretCAPE(severeWeatherData.hourly.cape[0]).risk}
                  </p>
                </div>
              </div>
            )}
          </div>
          
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Thunderstorm Indicators</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Current Risk</span>
                <span className="font-bold text-gray-800">
                  {severeWeatherData.hourly.cape?.[0] > 1000 ? 'Elevated' : 'Low'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Monitoring</span>
                <span className="font-bold text-gray-800">
                  {severeWeatherData.hourly.cape?.[0] > 2500 ? 'Required' : 'Normal'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderPlantStress = () => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
        <TreePine className="w-8 h-8 text-green-500" />
        Plant Stress Analysis
      </h3>
      
      {plantStressData?.hourly && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Activity className="w-6 h-6 text-green-600" />
              <span className="text-gray-700 font-semibold">VPD</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {plantStressData.hourly.vapour_pressure_deficit?.[0]?.toFixed(2) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">kPa</p>
            {plantStressData.hourly.vapour_pressure_deficit?.[0] && (
              <div className="mt-2 text-xs">
                <p className={interpretVPD(plantStressData.hourly.vapour_pressure_deficit[0]).level === 'Optimal' ? 'text-green-600' : 'text-yellow-600'}>
                  {interpretVPD(plantStressData.hourly.vapour_pressure_deficit[0]).level}
                </p>
              </div>
            )}
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Droplets className="w-6 h-6 text-blue-600" />
              <span className="text-gray-700 font-semibold">Humidity</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {plantStressData.hourly.relative_humidity_2m?.[0] || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">%</p>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Thermometer className="w-6 h-6 text-orange-600" />
              <span className="text-gray-700 font-semibold">Temperature</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {plantStressData.hourly.temperature_2m?.[0]?.toFixed(1) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">°C</p>
          </div>
        </div>
      )}
    </div>
  );

  const renderPressureLevels = () => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
        <Mountain className="w-8 h-8 text-gray-500" />
        Atmospheric Pressure Levels
      </h3>
      
      {pressureLevelData?.pressure_levels && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(pressureLevelData.pressure_levels).map(([level, data]) => (
            <div key={level} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold text-gray-800">{level}</h4>
                <span className="text-sm text-gray-500 bg-white px-2 py-1 rounded-full">
                  {data.altitude}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                {data.temperature && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Temp:</span>
                    <span className="font-semibold">{data.temperature[0]?.toFixed(1)}°C</span>
                  </div>
                )}
                {data.humidity && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Humidity:</span>
                    <span className="font-semibold">{data.humidity[0]}%</span>
                  </div>
                )}
                {data.wind_speed && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Wind:</span>
                    <span className="font-semibold">{data.wind_speed[0]?.toFixed(1)} m/s</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSeaWeather = () => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
        <WavesIcon className="w-8 h-8 text-blue-500" />
        Marine Conditions
      </h3>
      
      {seaWeatherData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Waves className="w-6 h-6 text-blue-600" />
              <span className="text-gray-700 font-semibold">Wave Height</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {seaWeatherData.current?.wave_height?.toFixed(1) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">meters</p>
          </div>
          
          <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Compass className="w-6 h-6 text-cyan-600" />
              <span className="text-gray-700 font-semibold">Wave Direction</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {seaWeatherData.current?.wave_direction || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">degrees</p>
          </div>
          
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <WindIcon className="w-6 h-6 text-indigo-600" />
              <span className="text-gray-700 font-semibold">Wave Period</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {seaWeatherData.current?.wave_period?.toFixed(1) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 mt-1">seconds</p>
          </div>
        </div>
      )}
    </div>
  );

  // Enhanced Features Navigation
  const featureTabs = [
    { id: 'current', label: 'Current', icon: Cloud },
    { id: 'solar', label: 'Solar', icon: SunDim },
    { id: 'agriculture', label: 'Agriculture', icon: TreePine },
    { id: 'severe', label: 'Severe', icon: CloudLightning },
    { id: 'atmosphere', label: 'Atmosphere', icon: Mountain },
    { id: 'marine', label: 'Marine', icon: WavesIcon },
  ];

  // Loading screen
  if (loading && !weather) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-white animate-spin mx-auto mb-4" />
          <p className="text-white text-xl font-semibold">Loading weather data...</p>
          <p className="text-blue-100 mt-2">Powered by Open-Meteo API</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-3 flex items-center justify-center gap-3">
            <Cloud className="w-12 h-12" />
            WeatherPro
          </h1>
          <p className="text-blue-100 text-lg">Complete Weather Forecast with Live Data</p>
        </div>

        {/* Search Bar with City Suggestions */}
        <div className="mb-8 relative">
          <div className="max-w-2xl mx-auto">
            <div className="flex gap-3">
              {/* Search Input */}
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for any city worldwide..."
                  className="w-full px-6 py-4 rounded-full text-gray-800 bg-white shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300 text-lg pr-14"
                />
                <Search className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                
                {/* City Search Dropdown */}
                {showSearchDropdown && citySearchResults.length > 0 && (
                  <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-2xl overflow-hidden z-50">
                    {citySearchResults.map((city, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleCitySelect(city)}
                        className="w-full px-6 py-4 text-left hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0"
                      >
                        <div className="flex items-center gap-3">
                          <MapPin className="w-5 h-5 text-blue-500 flex-shrink-0" />
                          <div>
                            <p className="font-semibold text-gray-800">{city.name}</p>
                            <p className="text-sm text-gray-500">
                              {city.admin1 && `${city.admin1}, `}{city.country}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Current Location Button */}
              <button
                onClick={getCurrentLocation}
                disabled={loading}
                className="bg-white text-blue-500 p-4 rounded-full shadow-lg hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Use current location"
              >
                <Navigation className="w-6 h-6" />
              </button>

              {/* Temperature Unit Toggle */}
              <button
                onClick={toggleTemperatureUnit}
                className="bg-white text-blue-500 p-4 rounded-full shadow-lg hover:bg-blue-50 transition-colors"
                title={`Switch to ${temperatureUnit === 'celsius' ? 'Fahrenheit' : 'Celsius'}`}
              >
                <Thermometer className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-500 text-white p-4 rounded-2xl flex items-center gap-3 shadow-lg">
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {weather && (
          <div className="space-y-6">
            
            {/* Enhanced Features Navigation */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden">
              <div className="flex overflow-x-auto">
                {featureTabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveFeature(tab.id)}
                      className={`flex-shrink-0 px-6 py-4 font-semibold transition-colors flex items-center gap-2 ${
                        activeFeature === tab.id 
                          ? 'bg-blue-500 text-white shadow-lg' 
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Weather Card */}
            {activeFeature === 'current' && (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8">
                
                {/* Location and Refresh */}
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <MapPin className="w-6 h-6 text-blue-500" />
                      <span className="text-2xl font-bold text-gray-800">
                        {weather.name}
                      </span>
                    </div>
                    <p className="text-gray-500 ml-8">
                      {weather.country && `${weather.country} • `}
                      {new Date().toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="p-3 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
                    title="Refresh weather data"
                  >
                    <RefreshCw className={`w-6 h-6 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {/* Main Weather Display */}
                <div className="grid md:grid-cols-2 gap-8 mb-6">
                  
                  {/* Temperature and Condition */}
                  <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-6 mb-4">
                      <span className="text-9xl">
                        {getWeatherEmoji(weather.weather[0].code || 0, weather.weather[0].icon?.includes('d'))}
                      </span>
                      <div>
                        <div className="text-8xl font-bold text-gray-800">
                          {Math.round(formatTemperature(weather.main.temp))}°
                          <span className="text-2xl ml-2 text-gray-500">
                            {temperatureUnit === 'celsius' ? 'C' : 'F'}
                          </span>
                        </div>
                        <p className="text-3xl text-gray-600 capitalize mt-2">
                          {weather.weather[0].description}
                        </p>
                      </div>
                    </div>
                    <div className="text-center md:text-left">
                      <p className="text-xl text-gray-500">
                        Feels like <span className="font-semibold text-gray-700">
                          {Math.round(formatTemperature(weather.main.feels_like))}°
                          {temperatureUnit === 'celsius' ? 'C' : 'F'}
                        </span>
                      </p>
                      <p className="text-lg text-gray-400 mt-1">
                        {getWeatherMain(weather.weather[0].code || 0)}
                      </p>
                    </div>
                  </div>

                  {/* Weather Stats Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    
                    {/* Wind */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <Wind className="w-7 h-7 text-blue-600" />
                        <span className="text-gray-600 font-semibold text-lg">Wind</span>
                      </div>
                      <p className="text-3xl font-bold text-gray-800">{Math.round(weather.wind.speed)}</p>
                      <p className="text-sm text-gray-500 mt-1">km/h {getWindDirection(weather.wind.deg)}</p>
                    </div>

                    {/* Humidity */}
                    <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <Droplets className="w-7 h-7 text-cyan-600" />
                        <span className="text-gray-600 font-semibold text-lg">Humidity</span>
                      </div>
                      <p className="text-3xl font-bold text-gray-800">{weather.main.humidity}</p>
                      <p className="text-sm text-gray-500 mt-1">percent</p>
                    </div>

                    {/* Pressure */}
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <Gauge className="w-7 h-7 text-purple-600" />
                        <span className="text-gray-600 font-semibold text-lg">Pressure</span>
                      </div>
                      <p className="text-3xl font-bold text-gray-800">{weather.main.pressure || 'N/A'}</p>
                      <p className="text-sm text-gray-500 mt-1">hPa</p>
                    </div>

                    {/* Air Quality */}
                    {airQuality && airQuality.current && (
                      <div className={`bg-gradient-to-br ${getAQIInfo(airQuality.current.us_aqi).color} rounded-2xl p-5`}>
                        <div className="flex items-center gap-3 mb-3">
                          <Activity className={`w-7 h-7 ${getAQIInfo(airQuality.current.us_aqi).textColor}`} />
                          <span className="text-gray-600 font-semibold text-lg">Air Quality</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{airQuality.current.us_aqi}</p>
                        <p className={`text-sm mt-1 font-medium ${getAQIInfo(airQuality.current.us_aqi).textColor}`}>
                          {getAQIInfo(airQuality.current.us_aqi).label}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Weather Info */}
                {airQuality && airQuality.current && (
                  <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-2xl">
                    <div className="text-center">
                      <p className="text-sm text-gray-500 mb-1">PM2.5</p>
                      <p className="text-xl font-bold text-gray-800">{airQuality.current.pm2_5?.toFixed(1) || 'N/A'}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-500 mb-1">PM10</p>
                      <p className="text-xl font-bold text-gray-800">{airQuality.current.pm10?.toFixed(1) || 'N/A'}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-500 mb-1">Ozone</p>
                      <p className="text-xl font-bold text-gray-800">{airQuality.current.ozone?.toFixed(1) || 'N/A'}</p>
                    </div>
                  </div>
                )}

                {/* Sunrise & Sunset */}
                {weather.sys && (weather.sys.sunrise || weather.sys.sunset) && (
                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-200">
                    {weather.sys.sunrise && (
                      <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-orange-100 to-orange-200 p-4 rounded-2xl">
                          <Sunrise className="w-8 h-8 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 font-medium">Sunrise</p>
                          <p className="text-2xl font-bold text-gray-800">{formatTime(weather.sys.sunrise)}</p>
                        </div>
                      </div>
                    )}
                    {weather.sys.sunset && (
                      <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-indigo-100 to-indigo-200 p-4 rounded-2xl">
                          <Sunset className="w-8 h-8 text-indigo-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 font-medium">Sunset</p>
                          <p className="text-2xl font-bold text-gray-800">{formatTime(weather.sys.sunset)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Enhanced Features Content */}
            {activeFeature === 'solar' && solarData && (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8">
                {renderSolarRadiation()}
              </div>
            )}

            {activeFeature === 'agriculture' && (soilData || plantStressData) && (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 space-y-8">
                {soilData && renderSoilMoisture()}
                {plantStressData && renderPlantStress()}
                {evapotranspirationData && (
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Evapotranspiration</h4>
                    <p className="text-2xl font-bold text-gray-800">
                      {evapotranspirationData.daily?.et0_fao_evapotranspiration?.[0]?.toFixed(2) || 'N/A'} mm/day
                    </p>
                    <p className="text-sm text-gray-500 mt-1">Water loss from soil and plants</p>
                  </div>
                )}
              </div>
            )}

            {activeFeature === 'severe' && severeWeatherData && (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8">
                {renderSevereWeather()}
              </div>
            )}

            {activeFeature === 'atmosphere' && (pressureLevelData || visibilityData) && (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 space-y-8">
                {pressureLevelData && renderPressureLevels()}
                {visibilityData && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <Eye className="w-6 h-6 text-blue-600" />
                        <span className="text-gray-700 font-semibold">Visibility</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-800">
                        {visibilityData.hourly.visibility?.[0]?.toFixed(1) || 'N/A'}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">km</p>
                    </div>
                    <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <CloudSnow className="w-6 h-6 text-cyan-600" />
                        <span className="text-gray-700 font-semibold">Freezing Level</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-800">
                        {visibilityData.hourly.freezing_level_height?.[0]?.toFixed(0) || 'N/A'}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">meters</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeFeature === 'marine' && seaWeatherData && (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8">
                {renderSeaWeather()}
              </div>
            )}

            {/* Forecast Tabs */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden">
              
              {/* Tab Buttons */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('hourly')}
                  className={`flex-1 py-5 px-6 font-bold text-lg transition-colors flex items-center justify-center gap-3 ${
                    activeTab === 'hourly' 
                      ? 'bg-blue-500 text-white shadow-lg' 
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Clock className="w-6 h-6" />
                  24-Hour Forecast
                </button>
                <button
                  onClick={() => setActiveTab('daily')}
                  className={`flex-1 py-5 px-6 font-bold text-lg transition-colors flex items-center justify-center gap-3 ${
                    activeTab === 'daily' 
                      ? 'bg-blue-500 text-white shadow-lg' 
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Calendar className="w-6 h-6" />
                  7-Day Forecast
                </button>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                
                {/* Hourly Forecast */}
                {activeTab === 'hourly' && hourlyData.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Next 24 Hours</h3>
                    <div className="overflow-x-auto -mx-6 px-6">
                      <div className="flex gap-4 pb-4" style={{ minWidth: 'max-content' }}>
                        {hourlyData.map((hour, idx) => (
                          <div 
                            key={idx}
                            className="flex-shrink-0 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5 text-center w-36 hover:shadow-lg transition-shadow"
                          >
                            <p className="text-base font-semibold text-gray-700 mb-3">
                              {formatTime(hour.time)}
                            </p>
                            <div className="text-5xl mb-3">
                              {getWeatherEmoji(hour.weather === 'Clear' ? 0 : 2)}
                            </div>
                            <p className="text-3xl font-bold text-gray-800 mb-2">
                              {Math.round(formatTemperature(hour.temp))}°
                            </p>
                            <p className="text-xs text-gray-500 mb-3 capitalize truncate">
                              {hour.description}
                            </p>
                            <div className="space-y-2">
                              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                                <Droplets className="w-4 h-4" />
                                <span>{hour.humidity}%</span>
                              </div>
                              <div className="flex items-center justify-center gap-2 text-sm text-blue-600">
                                <CloudRain className="w-4 h-4" />
                                <span>{hour.precipitationProbability || 0}%</span>
                              </div>
                              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                                <Wind className="w-4 h-4" />
                                <span>{Math.round(hour.windSpeed)} km/h</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Daily Forecast */}
                {activeTab === 'daily' && dailyData.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">7-Day Forecast</h3>
                    <div className="space-y-3">
                      {dailyData.map((day, idx) => (
                        <div 
                          key={idx}
                          className="bg-gradient-to-r from-blue-50 via-cyan-50 to-blue-50 rounded-2xl p-6 hover:shadow-xl transition-all"
                        >
                          <div className="grid grid-cols-12 gap-4 items-center">
                            
                            {/* Date */}
                            <div className="col-span-3 md:col-span-2">
                              <p className="font-bold text-lg text-gray-800">{formatDate(day.date)}</p>
                              <p className="text-sm text-gray-500">{new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                            </div>
                            
                            {/* Icon */}
                            <div className="col-span-2 md:col-span-1 text-center">
                              <span className="text-4xl">{getWeatherEmoji(day.weather === 'Clear' ? 0 : 2)}</span>
                            </div>
                            
                            {/* Description */}
                            <div className="col-span-4 md:col-span-3">
                              <p className="text-base font-medium text-gray-700 capitalize">
                                {day.description}
                              </p>
                              <p className="text-sm text-gray-500">{day.weather}</p>
                            </div>
                            
                            {/* Temperature */}
                            <div className="col-span-3 md:col-span-2 flex items-center gap-3">
                              <div className="flex items-center gap-1">
                                <TrendingUp className="w-5 h-5 text-red-500" />
                                <span className="font-bold text-xl text-gray-800">
                                  {Math.round(formatTemperature(day.tempMax))}°
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <TrendingDown className="w-5 h-5 text-blue-500" />
                                <span className="font-semibold text-lg text-gray-600">
                                  {Math.round(formatTemperature(day.tempMin))}°
                                </span>
                              </div>
                            </div>
                            
                            {/* Additional Info */}
                            <div className="col-span-12 md:col-span-4 flex items-center gap-6 text-sm">
                              <div className="flex items-center gap-2 text-gray-600">
                                <CloudRain className="w-5 h-5 text-blue-500" />
                                <span className="font-medium">{day.precipitationProbability || 0}%</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Droplets className="w-5 h-5 text-cyan-500" />
                                <span className="font-medium">{day.precipitation || 0} mm</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Wind className="w-5 h-5 text-indigo-500" />
                                <span className="font-medium">{Math.round(day.windSpeed)} km/h</span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Sunrise & Sunset for each day */}
                          {(day.sunrise || day.sunset) && (
                            <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-200">
                              {day.sunrise && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Sunrise className="w-4 h-4 text-orange-500" />
                                  <span>{formatTime(day.sunrise)}</span>
                                </div>
                              )}
                              {day.sunset && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Sunset className="w-4 h-4 text-indigo-500" />
                                  <span>{formatTime(day.sunset)}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Info */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-600 mb-2">
                <Activity className="w-5 h-5" />
                <p className="font-semibold">Data Source</p>
              </div>
              <p className="text-gray-500">
                Weather data provided by <span className="font-bold text-blue-600">Open-Meteo API</span>
              </p>
              <p className="text-sm text-gray-400 mt-1">
                Free weather API with no API key required • Updated every hour
              </p>
              {weather.timezone && (
                <p className="text-sm text-gray-500 mt-3">
                  Timezone: <span className="font-semibold">{weather.timezone}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {/* No Weather Data Message */}
        {!weather && !loading && (
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 text-center">
            <Cloud className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-3">No Weather Data</h2>
            <p className="text-gray-600 text-lg mb-6">
              Search for a city or use your current location to get started
            </p>
            <button
              onClick={getCurrentLocation}
              className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg transition-colors flex items-center gap-3 mx-auto"
            >
              <Navigation className="w-6 h-6" />
              Use My Location
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherApp;