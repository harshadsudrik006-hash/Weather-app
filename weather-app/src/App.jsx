import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

/* City local time */
const getCityLocalTime = (timezoneOffset = 0) => {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + timezoneOffset * 1000);
};

/* Theme by city time */
const getThemeByCityTime = (timezoneOffset = 0) => {
  const hour = getCityLocalTime(timezoneOffset).getHours();
  return hour >= 6 && hour < 18 ? "day" : "night";
};

function App() {
  const navigate = useNavigate();

  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("day");
  const [localTime, setLocalTime] = useState(null);

  /* Route Protection */
  useEffect(() => {
    if (!localStorage.getItem("loggedIn")) {
      navigate("/");
    }
  }, [navigate]);

  /*  Apply Theme */
  useEffect(() => {
    document.body.classList.remove("day", "night");
    document.body.classList.add(theme);
  }, [theme]);

  /*  Live Clock */
  useEffect(() => {
    if (!weather) return;

    const interval = setInterval(() => {
      setLocalTime(getCityLocalTime(weather.timezone));
    }, 1000);

    return () => clearInterval(interval);
  }, [weather]);

  /*  Fetch Favorites */
  const fetchFavorites = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/cities/${userId}`
      );
      const data = await res.json();
      setFavorites(data);
    } catch (err) {
      console.log("Error fetching favorites");
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  /*  Weather overlay */
  const setWeatherTheme = (main) => {
    document.body.classList.remove("sunny", "cloudy", "rainy");

    if (main === "Clear") document.body.classList.add("sunny");
    else if (main === "Clouds") document.body.classList.add("cloudy");
    else if (main === "Rain" || main === "Drizzle")
      document.body.classList.add("rainy");
  };

  /*  Search Weather */
  const handleSearch = async () => {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    const apiKey = "02ffd8ee8b5da761b58c0e1851f5ba46";  
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
      setLoading(true);
      setError("");

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "City not found");
        setWeather(null);
        return;
      }

      setWeather(data);

      const mainWeather = data.weather?.[0]?.main;
      if (mainWeather) setWeatherTheme(mainWeather);

      setTheme(getThemeByCityTime(data.timezone));
      setLocalTime(getCityLocalTime(data.timezone));
    } catch {
      setError("Something went wrong");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  /* Location Weather */
  const handleLocationWeather = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const apiKey = "02ffd8ee8b5da761b58c0e1851f5ba46";


        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;

        try {
          const res = await fetch(url);
          const data = await res.json();

          if (!res.ok) {
            setError(data.message || "Unable to fetch weather");
            setWeather(null);
            return;
          }

          setWeather(data);

          const mainWeather = data.weather?.[0]?.main;
          if (mainWeather) setWeatherTheme(mainWeather);

          setTheme(getThemeByCityTime(data.timezone));
          setLocalTime(getCityLocalTime(data.timezone));
        } catch {
          setError("Unable to fetch location weather");
          setWeather(null);
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("Location permission denied");
        setLoading(false);
      }
    );
  };

  /*  Add to Favorite */
  const handleAddFavorite = async () => {
    if (!weather) return;

    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("User not logged in");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/cities/save",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            city: weather.name,
            country: weather.sys.country,
          }),
        }
      );

      const data = await res.json();
      alert(data.message);

      fetchFavorites(); // refresh list
    } catch {
      alert("Failed to save favorite");
    }
  };

  /*  Weather Icon */
  const WeatherIcon = ({ main }) => {
    if (main === "Clear") return <div className="sun">☀️</div>;
    if (main === "Clouds") return <div className="cloud">☁️</div>;
    if (main === "Rain" || main === "Drizzle")
      return <div className="rain">🌧️</div>;
    return <div className="cloud">🌈</div>;
  };

  return (
    <div className="app">
      <h1>{theme === "day" ? "☀️" : "🌙"} Weather App</h1>

      <input
        type="text"
        placeholder="Enter city name"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />

      <button onClick={handleSearch}>Search</button>
      <button onClick={handleLocationWeather}>
        📍 Use My Location
      </button>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="card">
          <WeatherIcon main={weather.weather[0].main} />

          <h2>
            {weather.name}, {weather.sys.country}
          </h2>

          <p className="temp">{weather.main.temp}°C</p>
          <p>{weather.weather[0].description}</p>

          <p>💧 Humidity: {weather.main.humidity}%</p>
          <p>💨 Wind: {weather.wind.speed} m/s</p>

          <p>
            🕒{" "}
            {localTime &&
              localTime.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
          </p>

          <button
            onClick={handleAddFavorite}
            className="favorite-btn"
          >
            ⭐ Add to Favorite
          </button>
        </div>
      )}

      {/*  Favorite Cities */}
      {favorites.length > 0 && (
        <div className="favorites">
          <h3>⭐ Favorite Cities</h3>
          {favorites.map((fav) => (
            <p key={fav._id}>
              {fav.city}, {fav.country}
            </p>
          ))}
        </div>
      )}

      <div className="log">
        <button
          onClick={() => {
            localStorage.removeItem("loggedIn");
            localStorage.removeItem("userId");
            navigate("/");
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default App;
