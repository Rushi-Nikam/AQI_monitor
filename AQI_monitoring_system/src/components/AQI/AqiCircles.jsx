import React, { useState, useEffect } from "react";
import Circle from "./Circle";
import { BsFillInfoCircleFill } from "react-icons/bs";

const AqiCircle = ({ location }) => {
  const [citydata, setCitydata] = useState(null);
  const [time, setTime] = useState(null);
  const [show, setShow] = useState(false);

  const AQI_ENDPOINT = import.meta.env.VITE_AQI_ENDPOINT;
  const AQI_URL = import.meta.env.VITE_URL;

  const handler = () => setShow((prev) => !prev);

  // Fetch AQI data periodically
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`aqi_values/get-data/`);
        if (!response.ok) throw new Error("Network response was not ok");
        const sensorData = await response.json();

        if (sensorData?.Bus_data) {
          setCitydata(sensorData.Bus_data);
          setTime(sensorData.timestamp);
        } else {
          setCitydata(null);
        }
      } catch (error) {
        console.error("Error fetching AQI data:", error);
        setCitydata(null);
      }
    };

    fetchData(); // initial call
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [location, AQI_URL]);

  return (
    <main className="w-full sm:w-[420px] md:w-[520px] lg:w-[680px] max-w-3xl min-h-[400px] py-6 px-4 md:px-8 lg:px-12 rounded-lg transition-transform cursor-pointer text-[#111830] shadow-md bg-white">
      {/* Header Section */}
      <div className="text-center text-[#111830] mb-6">
        <h1 className="text-xl font-extrabold">
          Live Air Quality of {location}
        </h1>
        <p className="text-md mt-2">Maharashtra, India</p>
      </div>

      {/* Content Section */}
      <div className="flex flex-col items-center justify-center">
        {/* Circle Component */}
        <Circle aqiValue={citydata?.aqi ?? 0} />

        {/* Info Button + Timestamp */}
        <div className="mt-4 flex flex-col items-center">
          <button
            className="flex items-center justify-center text-[#111830] hover:text-gray-600 transition-colors"
            onClick={handler}
          >
            <BsFillInfoCircleFill size={22} />
          </button>

          {show && (
            <span className="mt-2 text-sm md:text-base font-medium">
              {time
                ? new Date(time).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })
                : "Loading..."}
            </span>
          )}
        </div>
      </div>
    </main>
  );
};

export default AqiCircle;
