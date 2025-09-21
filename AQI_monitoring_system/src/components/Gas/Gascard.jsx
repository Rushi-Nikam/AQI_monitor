import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

const GasCard = ({ title, semititle, value = 50, maxValue = 500 }) => {
  const svgRef = useRef(null);

  const getAqiColor = (value) => {
    if (value <= 50) return { color: "#00b050", text: "Good" };
    else if (value <= 100) return { color: "#92d050", text: "Satisfactory" };
    else if (value <= 200) return { color: "#ffff00", text: "Moderate" };
    else if (value <= 300) return { color: "#ff9900", text: "Poor" };
    else if (value <= 400) return { color: "#ff0000", text: "Very Poor" };
    else return { color: "#c00000", text: "Severe" };
  };

  const { color: progressColor, text } = getAqiColor(value);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const width = 120;
    const height = 120;
    const radius = 45;
    const strokeWidth = 20;
    const circumference = 2 * Math.PI * radius;

    svg.selectAll("*").remove();

    // Background Circle
    svg
      .append("circle")
      .attr("cx", width / 2)
      .attr("cy", height / 2)
      .attr("r", radius)
      .attr("fill", "none")
      .attr("stroke", "rgba(0,0,0,0.1)")
      .attr("stroke-width", strokeWidth);

    // Progress Circle
    const progressCircle = svg
      .append("circle")
      .attr("cx", width / 2)
      .attr("cy", height / 2)
      .attr("r", radius)
      .attr("fill", "none")
      .attr("stroke", progressColor)
      .attr("stroke-width", strokeWidth)
      .attr("stroke-dasharray", circumference)
      .attr("stroke-dashoffset", circumference)
      .style("transition", "stroke 1s ease-in-out");

    progressCircle
      .transition()
      .duration(1000)
      .ease(d3.easeCubicInOut)
      .attr("stroke-dashoffset", circumference * (1 - value / maxValue));

    // Value Text
    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height / 2 + 5)
      .attr("text-anchor", "middle")
      .attr("fill", "#111830")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text(value);
  }, [value, maxValue, progressColor]);

  return (
    <div className="rounded-lg flex flex-col sm:flex-row items-center max-w-xs w-full bg-white/70 shadow-md p-3 sm:p-4 backdrop-blur">
      {/* Left Side: Fixed SVG */}
      <div className="flex flex-col items-center">
        <svg
          ref={svgRef}
          width={120}
          height={120}
          viewBox="0 0 120 120"
          preserveAspectRatio="xMidYMid meet"
        ></svg>
      </div>

      {/* Right Side: Text */}
      <div className="flex flex-col items-start sm:ml-4 gap-2 w-full sm:w-auto">
        <div className="text-base sm:text-lg font-semibold mt-2">{title}</div>
        <div className="text-xs sm:text-sm font-normal">{semititle}</div>
        <div className="text-base sm:text-lg font-bold">{text}</div>
      </div>
    </div>
  );
};

export default GasCard;
