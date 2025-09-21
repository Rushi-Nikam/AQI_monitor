import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const Circle = ({
  aqiValue = 100,
  maxAqi = 500,
  AQI = "Air Quality Index",
  isDarkMode,
}) => {
  const svgRef = useRef(null);

  const validAqiValue = isNaN(aqiValue) ? 0 : aqiValue;
  const validMaxAqi = isNaN(maxAqi) || maxAqi === 0 ? 500 : maxAqi;

  const getStrokeColorAndText = (aqi) => {
    if (aqi <= 50) return { color: '#00b050', text: 'Good' };
    else if (aqi <= 100) return { color: '#92d050', text: 'Satisfactory' };
    else if (aqi <= 200) return { color: '#ffff00', text: 'Moderate' };
    else if (aqi <= 300) return { color: '#ff9900', text: 'Poor' };
    else if (aqi <= 400) return { color: '#ff0000', text: 'Very Poor' };
    else return { color: '#c00000', text: 'Severe' };
  };
  const { color, text } = getStrokeColorAndText(validAqiValue);

  // Responsive base size
  const baseSize = 300; // SVG viewBox size
  const radius = 100;
  const strokeWidth = 30;
  const center = baseSize / 2;

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const circumference = 2 * Math.PI * radius;
    const progressValue = circumference * (1 - validAqiValue / validMaxAqi);

    svg.selectAll('*').remove();

    // Background circle
    svg
      .append('circle')
      .attr('cx', center)
      .attr('cy', center)
      .attr('r', radius)
      .attr('fill', 'none')
      .attr('stroke','rgba(69,63,63,0.25')
      .attr('stroke-width', strokeWidth);

    // Progress circle
    const progressCircle = svg
      .append('circle')
      .attr('cx', center)
      .attr('cy', center)
      .attr('r', radius)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', strokeWidth)
      .attr('stroke-dasharray', circumference)
      .attr('stroke-dashoffset', circumference)
      .attr('stroke-linecap', 'round')
      .style('transition', 'stroke-dashoffset 0.1s ease-in-out');

    progressCircle
      .transition()
      .duration(1000)
      .ease(d3.easeCubicInOut)
      .attr('stroke-dashoffset', progressValue);

    // AQI value
    svg
      .append('text')
      .attr('x', center)
      .attr('y', center + 15)
      .attr('text-anchor', 'middle')
      .attr('fill', color)
      .style('font-size', '3em')
      .style('font-weight', 'bold')
      .text(validAqiValue)
      .style('dominant-baseline', 'middle');

    // Category
    svg
      .append('text')
      .attr('x', center)
      .attr('y', center + 70)
      .attr('text-anchor', 'middle')
      .attr('fill', isDarkMode ? 'white' : '#111830')
      .style('font-size', '1em')
      .style('font-weight', 'normal')
      .text(text);

    // AQI label
    svg
      .append('text')
      .attr('x', center)
      .attr('y', center - 40)
      .attr('text-anchor', 'middle')
      .attr('fill', isDarkMode ? 'white' : '#111830')
      .style('font-size', '1em ')
      .style('font-weight', 'semi-bold')
      .text(AQI);
  }, [validAqiValue, validMaxAqi, color, isDarkMode]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${baseSize} ${baseSize}`}
        width="100%"
        height="100%"
        style={{ maxWidth: '300px', height: 'auto' }}
      ></svg>
    </div>
  );
};

export default Circle;