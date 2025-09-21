import React, { useState, useEffect } from "react";
import GasCard from "./Gascard";
import { WiHumidity } from "react-icons/wi";
import { FaTemperatureHigh } from "react-icons/fa";

const Gases = () => {
  const [value, setValue] = useState({});
  const AQI_ENDPOINT = import.meta.env.VITE_AQI_ENDPOINT;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(AQI_ENDPOINT);
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        setValue(data.Bus_data || {});
      } catch (error) {
        console.error("Error fetching AQI data:", error);
      }
    };

    fetchData(); // Initial fetch
    const intervalId = setInterval(fetchData, 3000);
    return () => clearInterval(intervalId);
  }, [AQI_ENDPOINT]);

  const gasData = [
    { title: "CO", semititle: "(Carbon Monoxide)", value: value.mq7 ?? "-" },
    { title: "O₃", semititle: "(Ozone)", value: value.mq131 ?? "-" },
    { title: "PM2.5", semititle: "(Micro dust)", value: value.pm25 ?? "-" },
    { title: "PM10", semititle: "(Particulate Matter)", value: value.pm10 ?? "-" },
    { title: "NH₃", semititle: "(Ammonia)", value: value.nh3 ?? "-" },
    { title: "NO₂", semititle: "(Nitrogen dioxide)", value: value.no2 ?? "-" },
  ];

  return (
    <div className="cursor-pointer max-w-[1200px] mx-auto w-full bg-gray-100 border rounded-lg p-4 sm:p-6 md:p-8 lg:p-10">
      {/* Title */}
      <div className="flex justify-center items-center text-center text-sm sm:text-base md:text-lg lg:text-xl font-bold my-3">
        <h1>Gases Responsible for Air Quality Index</h1>
      </div>

      {/* Humidity and Temperature */}
      <div className="flex flex-col sm:flex-row justify-between items-center my-5 gap-6">
        <div className="flex text-sm sm:text-base md:text-lg lg:text-xl justify-between items-center gap-3 sm:gap-4">
          <WiHumidity size={28} className="sm:size-[32px] md:size-[36px] lg:size-[40px]" />
          <span>Humidity</span>
          <div>{value.humidity ?? "23"}%</div>
        </div>
        <div className="flex text-sm sm:text-base md:text-lg lg:text-xl justify-between items-center gap-3 sm:gap-4">
          <FaTemperatureHigh size={28} className="sm:size-[32px] md:size-[36px] lg:size-[40px]" />
          <span>Temperature</span>
          <div>{value.temperature ?? "40"}°C</div>
        </div>
      </div>

      {/* Horizontal Line */}
      <div className="w-full h-px bg-gray-400 my-4"></div>

      {/* Gases Cards */}
     {/* Gases Cards */}
<div className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-10">
  {gasData.map((gas, index) => (
    <div
      key={index}
      className="w-full sm:w-[45%] lg:w-[30%] flex justify-center"
    >
      <GasCard
        value={gas.value}
        title={gas.title}
        semititle={gas.semititle}
      />
    </div>
  ))}
</div>

    </div>
  );
};

export default Gases;
