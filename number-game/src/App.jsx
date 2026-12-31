
import { useState, useEffect } from "react";
import "./App.css";

// Temperature Hint Function
const getTemperature = (guess, secretNumber) => {
  const difference = Math.abs(guess - secretNumber);

  if (difference === 0) return "🎉 Correct Number!";
  else if (difference <= 2) return "🔥 Very Hot!";
  else if (difference <= 4) return "🔥 Hot!";
  else if (difference <= 6) return "🌡️ Warm!";
  else return "❄️ Cold!";
};

// Weather Description
const getWeatherDescription = (code) => {
  if (code === 0) return "☀️ Clear Sky";
  if (code <= 3) return "⛅ Partly Cloudy";
  if (code <= 48) return "🌫️ Foggy";
  if (code <= 57) return "🌦️ Drizzle";
  if (code <= 67) return "🌧️ Rainy";
  if (code <= 77) return "❄️ Snow";
  if (code <= 82) return "🌧️ Rain Showers";
  if (code <= 86) return "🌨️ Snow Showers";
  if (code <= 99) return "⛈️ Thunderstorm";
  return "Weather information unavailable";
};

function App() {
  const [playerName, setPlayerName] = useState("");

  const [number, setNumber] = useState(
    Math.floor(Math.random() * 10) + 1
  );

  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState(
    "Guess a number between 1 and 10"
  );

  const [won, setWon] = useState(false);
  const [saved, setSaved] = useState(false);
  const [temperature, setTemperature] = useState("");

  // Leaderboard State
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);

  // Weather State
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");

  // Fetch Scores from MySQL
  const fetchScores = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/scores"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Unable to load scores");
      }

      setScores(data);
    } catch (error) {
      console.log("Leaderboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores();
    getMyLocationWeather();
  }, []);

  // Automatic Current Location Weather
  const getMyLocationWeather = () => {
    if (!navigator.geolocation) {
      setWeatherError("Location is not supported by your browser!");
      return;
    }

    setWeatherLoading(true);
    setWeatherError("");
    setWeather(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
// Get City Name using Reverse Geocoding
const locationResponse = await fetch(
  `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
);

const locationData = await locationResponse.json();

const cityName =
  locationData.address.city ||
  locationData.address.town ||
  locationData.address.village ||
  locationData.address.suburb ||
  "Unknown Location";

const countryName = locationData.address.country || "";
          // Get Weather
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
          );

          const data = await response.json();

          if (!response.ok || !data.current) {
            throw new Error("Weather data not available!");
          }

          
            setWeather({
  city: cityName,
  country: countryName,
  temperature: data.current.temperature_2m,
  feelsLike: data.current.apparent_temperature,
  humidity: data.current.relative_humidity_2m,
  wind: data.current.wind_speed_10m,
  code: data.current.weather_code,
});
          

        } catch (error) {
          setWeatherError(error.message);
        } finally {
          setWeatherLoading(false);
        }
      },

      (error) => {
        setWeatherLoading(false);

        if (error.code === 1) {
          setWeatherError("Please allow location permission!");
        } else {
          setWeatherError("Unable to detect your location!");
        }
      }
    );
  };

  // Check Guess Number
  const checkNumber = () => {
    if (!playerName.trim()) {
      setMessage("Please enter your name first!");
      return;
    }

    if (
      guess === "" ||
      Number(guess) < 1 ||
      Number(guess) > 10
    ) {
      setMessage("Enter a number between 1 and 10!");
      return;
    }

    const userGuess = Number(guess);
    const newAttempts = attempts + 1;

    setAttempts(newAttempts);

    setTemperature(
      getTemperature(userGuess, number)
    );

    if (userGuess === number) {
      setMessage(
        `Congratulations! ${number} is the Winner Number!`
      );
      setWon(true);
    } else if (userGuess < number) {
      setMessage("Too low! Try a bigger number.");
    } else {
      setMessage("Too high! Try a smaller number.");
    }

    setGuess("");
  };

  // Save Score to MySQL
  const saveScore = async () => {
    if (saved) return;

    try {
      const response = await fetch(
        "http://localhost:5000/scores",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            player_name: playerName.trim(),
            attempts: attempts,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Score save failed"
        );
      }

      setSaved(true);
      setMessage("You won! Score saved successfully!");

      await fetchScores();
    } catch (error) {
      setMessage("Score save error: " + error.message);
    }
  };

  // Restart Game
  const restartGame = () => {
    setNumber(Math.floor(Math.random() * 10) + 1);
    setGuess("");
    setAttempts(0);
    setWon(false);
    setSaved(false);
    setTemperature("");
    setMessage("Guess a number between 1 and 10");
  };

  return (
    <div className="game-container">

      <h1>🎮 Number Guessing Game</h1>

      <p>Welcome to the game!</p>

      {/* Weather Section */}
      <div className="weather-container">

        <h2>🌦️ Your Local Weather</h2>

        <button
          onClick={getMyLocationWeather}
          disabled={weatherLoading}
        >
          {weatherLoading
            ? "Detecting Location..."
            : "📍 Get My Current Weather"}
        </button>

        {weatherLoading && (
          <p>Getting your location and weather...</p>
        )}

        {weatherError && (
          <p className="weather-error">{weatherError}</p>
        )}

        {weather && (
          <div className="weather-result">

            <h2>📍 Your Current Location</h2>

            <h1>{weather.temperature}°C</h1>

            <h3>
              {getWeatherDescription(weather.code)}
            </h3>

            <p>
              🌡️ Feels Like: {weather.feelsLike}°C
            </p>

            <p>
              💧 Humidity: {weather.humidity}%
            </p>

            <p>
              💨 Wind Speed: {weather.wind} km/h
            </p>

          </div>
        )}

      </div>

      {/* Game Section */}
      <input
        type="text"
        placeholder="Enter your name"
        value={playerName}
        onChange={(e) =>
          setPlayerName(e.target.value)
        }
        disabled={won}
      />

      <h3>Guess a number between 1 and 10</h3>

      <input
        type="number"
        placeholder="Enter your guess"
        value={guess}
        onChange={(e) =>
          setGuess(e.target.value)
        }
        disabled={won}
      />

      {!won && (
        <button onClick={checkNumber}>
          Submit Guess
        </button>
      )}

      <h2>{message}</h2>

      {temperature && (
        <h2 className="temperature">
          {temperature}
        </h2>
      )}

      <h3>Attempts: {attempts}</h3>

      {won && (
        <>
          <button
            onClick={saveScore}
            disabled={saved}
          >
            {saved ? "Score Saved" : "Save Score"}
          </button>

          <button onClick={restartGame}>
            Play Again
          </button>
        </>
      )}

      {/* Leaderboard */}
      <div className="leaderboard">

        <h2>🏆 Leaderboard</h2>

        <button onClick={fetchScores}>
          Refresh Scores
        </button>

        {loading && <p>Loading scores...</p>}

        {!loading && scores.length === 0 && (
          <p>No scores yet!</p>
        )}

        {!loading &&
          scores.map((player, index) => (
            <div
              key={player.id}
              className="score-item"
            >
              <span>
                {index + 1}. {player.player_name}
              </span>

              <span>
                {player.attempts} Attempts
              </span>
            </div>
          ))}
      </div>

    </div>
  );
}

export default App;
