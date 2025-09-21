import React from "react";

const getAQICategory = (aqi) => {
  if (aqi <= 50) return { label: "Good", color: "bg-green-500" };
  if (aqi <= 100) return { label: "Moderate", color: "bg-yellow-500" };
  if (aqi <= 150) return { label: "Unhealthy (Sensitive)", color: "bg-orange-500" };
  if (aqi <= 200) return { label: "Unhealthy", color: "bg-red-500" };
  if (aqi <= 300) return { label: "Very Unhealthy", color: "bg-purple-600" };
  return { label: "Hazardous", color: "bg-rose-700" };
};

const LiveAQICard = ({ location = "Pune", aqi = 110, primaryPollutant = "PM2.5" }) => {
  const { label, color } = getAQICategory(aqi);

  return (
    <div className="w-full max-w-sm mx-auto rounded-2xl shadow-xl p-6 bg-white border border-gray-200 hover:scale-105 transition-transform">
      <h3 className="text-xl font-semibold text-gray-700 mb-4">{location} - Live AQI</h3>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-5xl font-bold text-gray-900">{aqi}</p>
          <p className="text-sm font-medium text-gray-500">{label}</p>
        </div>
        <div
          className={`w-16 h-16 flex items-center justify-center rounded-full text-white font-bold text-lg ${color} shadow-lg`}
        >
          {aqi}
        </div>
      </div>

      <div className="mt-4">
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-3 rounded-full ${color} transition-all duration-700`}
            style={{ width: `${Math.min((aqi / 500) * 100, 100)}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex justify-between text-sm">
        <p className="text-gray-600">Primary Pollutant:</p>
        <p className="font-medium text-gray-800">{primaryPollutant}</p>
      </div>
    </div>
  );
};

export default LiveAQICard;
