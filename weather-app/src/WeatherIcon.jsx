import "./weatherIcon.css";

export default function WeatherIcon({ condition }) {
  if (condition.includes("cloud")) return <div className="cloud">☁️</div>;
  if (condition.includes("rain")) return <div className="rain">🌧</div>;
  if (condition.includes("clear")) return <div className="sun">☀️</div>;

  return <div className="default">🌈</div>;
}
