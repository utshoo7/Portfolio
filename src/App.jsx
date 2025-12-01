import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  WiDaySunny,
  WiCloudy,
  WiRain,
  WiSnow,
  WiThunderstorm,
  WiFog,
  WiHumidity,
  WiStrongWind,
  WiBarometer,
} from "react-icons/wi";
import { FiSearch, FiMapPin, FiSunrise, FiSunset, FiLoader } from "react-icons/fi";
import { format } from "date-fns";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_KEY = "5c06edff5a33eccbcfddf1641d0f219d"; 
  useEffect(() => {
    fetchData("Dhaka");
  }, []);

  const fetchData = async (location) => {
    if (!location.trim()) return;

    try {
      setLoading(true);
      setError("");
      setWeather(null);
      setForecast(null);

      const weatherRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${API_KEY}&units=metric`
      );

      setWeather(weatherRes.data);

      const { lat, lon } = weatherRes.data.coord;

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );

      setForecast(forecastRes.data);
      setCity("");
    } catch (err) {
      setError("City not found! Try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderParticles = () => {
    if (!weather) return null;
    const condition = weather.weather[0].main.toLowerCase();
    const count = 50;

    return [...Array(count)].map((_, i) => {
      const isRain = condition.includes("rain") || condition.includes("drizzle");
      const isSnow = condition.includes("snow");

      return (
        <motion.div
          key={i}
          className="absolute"
          style={{
            width: isRain ? 2 : isSnow ? 7 : 4,
            height: isRain ? 20 : isSnow ? 7 : 4,
            borderRadius: "50%",
            background: isSnow ? "white" : "rgba(255,255,255,0.6)",
            boxShadow: isSnow ? "0 0 10px rgba(255,255,255,0.8)" : "none",
          }}
          initial={{ x: Math.random() * window.innerWidth, y: -50 }}
          animate={{ y: window.innerHeight + 50 }}
          transition={{
            duration: isSnow ? 15 + Math.random() * 10 : 3 + Math.random() * 3,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 5,
          }}
        />
      );
    });
  };

  const bg = () => {
    if (!weather) return "from-[#0f172a] via-[#1e1b4b] to-[#0f172a]";
    const c = weather.weather[0].main.toLowerCase();
    const temp = weather.main.temp;

    if (c.includes("clear")) return temp > 30 ? "from-orange-600 to-pink-700" : "from-blue-500 to-cyan-700";
    if (c.includes("cloud")) return "from-gray-600 to-gray-800";
    if (c.includes("rain") || c.includes("drizzle")) return "from-slate-700 to-slate-900";
    if (c.includes("snow")) return "from-gray-200 to-blue-200";
    if (c.includes("thunder")) return "from-purple-900 to-black";
    return "from-indigo-700 via-purple-800 to-black";
  };

  const icon = (main, size = 90) => {
    const m = main.toLowerCase();
    const map = {
      clear: <WiDaySunny size={size} className="text-yellow-300 drop-shadow-2xl" />,
      clouds: <WiCloudy size={size} className="text-gray-300" />,
      rain: <WiRain size={size} className="text-blue-300" />,
      drizzle: <WiRain size={size} className="text-blue-300" />,
      snow: <WiSnow size={size} className="text-white drop-shadow-2xl" />,
      thunderstorm: <WiThunderstorm size={size} className="text-yellow-400 drop-shadow-2xl" />,
      mist: <WiFog size={size} className="text-gray-400" />,
      fog: <WiFog size={size} className="text-gray-400" />,
      haze: <WiFog size={size} className="text-gray-400" />,
    };
    return map[m] || map.clear;
  };

  const hourlyData = forecast?.list?.slice(0, 8) || [];

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bg()} relative overflow-hidden transition-all duration-1000`}>
      {renderParticles()}

      <div className="relative z-10 px-6 py-10 max-w-5xl mx-auto">
        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-pink-300 to-purple-400 drop-shadow-2xl"
        >
         Weather Now
        </motion.h1>
        <p className="text-center text-white/70 text-lg mt-2"></p>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4 mt-10 max-w-2xl mx-auto">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchData(city)}
            className="flex-1 px-8 py-5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white placeholder-white/50 text-lg focus:outline-none focus:ring-4 focus:ring-pink-500/50"
          />
          <button
            onClick={() => fetchData(city)}
            disabled={loading || !city.trim()}
            className="px-10 py-5 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full font-bold text-white shadow-xl hover:scale-105 disabled:opacity-50 transition"
          >
            {loading ? <FiLoader className="animate-spin mx-auto" size={28} /> : "Search"}
          </button>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center text-red-400 mt-6 text-xl bg-red-900/30 py-4 rounded-xl border border-red-500/50"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Main Weather */}
        {weather && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-12 bg-white/10 backdrop-blur-3xl rounded-3xl p-8 border border-white/20 shadow-2xl"
          >
            <div className="text-center">
              <h2 className="text-4xl font-bold text-white flex items-center justify-center gap-3">
                <FiMapPin className="text-pink-400" /> {weather.name}, {weather.sys.country}
              </h2>
              <p className="text-white/70 mt-2">{format(new Date(), "EEEE, MMMM d • h:mm a")}</p>

              <div className="mt-8">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 8 }}
                  className="text-9xl md:text-[12rem] font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-200 via-pink-300 to-red-500"
                >
                  {Math.round(weather.main.temp)}°
                </motion.div>
                {icon(weather.weather[0].main, 160)}
                <p className="text-3xl text-white capitalize mt-4">{weather.weather[0].description}</p>
                <p className="text-white/70 text-xl">Feels like {Math.round(weather.main.feels_like)}°</p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-12">
                {/* Stats items same as before */}
              </div>
            </div>
          </motion.div>
        )}

        {/* Hourly Forecast */}
        {hourlyData.length > 0 && (
          <div className="mt-12">
            <h3 className="text-3xl text-white font-bold text-center mb-6">Next 24 Hours</h3>
            <div className="flex overflow-x-auto gap-4 pb-4">
              {hourlyData.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex-shrink-0 w-32 bg-white/10 backdrop-blur-xl rounded-2xl p-4 text-center border border-white/20"
                >
                  <p className="text-white/70 text-sm">{format(new Date(item.dt * 1000), "h a")}</p>
                  {icon(item.weather[0].main, 40)}
                  <p className="text-white text-2xl font-bold mt-2">{Math.round(item.main.temp)}°</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}