import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const InteractiveAQIChart = () => {
  const svgRef = useRef();
  const [data, setData] = useState([]);

  useEffect(() => {
    d3.csv("/Info/bus_2.csv").then((rawData) => {
      const parsed = rawData.map(d => ({
        temperature: +d.temperature,
        nh3: +d.nh3,
        no2: +d.no2,
        mq131: +d.mq131,
        mq7: +d.mq7,
        pm25: +d.pm25,
        pm10: +d.pm10,
        aqi: +d.aqi,
        humidity: +d.humidity,
        timestamp: new Date(+d.timestamp),
      }));
      setData(parsed);
    });
  }, []);

  useEffect(() => {
    if (!data.length) return;

    const pollutants = ["pm25", "pm10", "nh3", "no2"];
    const colors = d3.scaleOrdinal()
      .domain(pollutants)
      .range(["#FFD700","#FF4500","#FFA500","#32CD32"]);

    const margin = { top: 50, right: 180, bottom: 60, left: 60 };
    const width = 1000 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    d3.select(svgRef.current).selectAll("*").remove();
    const svg = d3.select(svgRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleTime()
      .domain(d3.extent(data, d => d.timestamp))
      .range([0, width]);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => Math.max(d.pm25, d.pm10, d.nh3, d.no2)) * 1.2])
      .range([height, 0]);

    const yAQI = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.aqi) * 1.2])
      .range([height, 0]);

    // Axes
    svg.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x));
    svg.append("g").call(d3.axisLeft(y));
    svg.append("g").attr("transform", `translate(${width},0)`).call(d3.axisRight(yAQI));

    // Stacked Area
    const stack = d3.stack().keys(pollutants).order(d3.stackOrderNone).offset(d3.stackOffsetNone);
    const stackedData = stack(data);

    const area = d3.area()
      .x(d => x(d.data.timestamp))
      .y0(d => y(d[0]))
      .y1(d => y(d[1]))
      .curve(d3.curveMonotoneX);

    svg.selectAll(".area")
      .data(stackedData)
      .enter()
      .append("path")
      .attr("class", "area")
      .attr("d", area)
      .attr("fill", d => colors(d.key))
      .attr("opacity", 0.7);

    // AQI line
    const line = d3.line()
      .x(d => x(d.timestamp))
      .y(d => yAQI(d.aqi))
      .curve(d3.curveMonotoneX);

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "violet")
      .attr("stroke-width", 2.5)
      .attr("d", line);

    // AQI dots
    svg.selectAll(".dot")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", d => x(d.timestamp))
      .attr("cy", d => yAQI(d.aqi))
      .attr("r", 4)
      .attr("fill", "violet")
      .attr("opacity", 0.9)
      .on("mouseover", (event, d) => {
        d3.select("#tooltip")
          .style("opacity", 1)
          .html(`
            <strong>${d.timestamp.toLocaleString()}</strong><br/>
            Temperature: ${d.temperature}<br/>
            Humidity: ${d.humidity}<br/>
            NH3: ${d.nh3}<br/>
            NO2: ${d.no2}<br/>
            MQ131: ${d.mq131}<br/>
            MQ7: ${d.mq7}<br/>
            PM2.5: ${d.pm25}<br/>
            PM10: ${d.pm10}<br/>
            AQI: ${d.aqi}
          `)
          .style("left", event.pageX + 15 + "px")
          .style("top", event.pageY - 50 + "px");
      })
      .on("mouseout", () => {
        d3.select("#tooltip").style("opacity", 0);
      });

    // Legend
    const legend = svg.append("g").attr("transform", `translate(${width + 20},0)`);
    pollutants.concat("AQI").forEach((p, i) => {
      const g = legend.append("g")
        .attr("transform", `translate(0,${i*25})`)
        .style("cursor","pointer")
        .on("click", () => {
          if(p==="AQI"){
            const active = svg.selectAll("circle").style("opacity")==="1";
            svg.selectAll("circle").transition().style("opacity", active?0:1);
            svg.selectAll("path.line").transition().style("opacity", active?0:1);
          } else {
            const active = svg.selectAll(`.area`).filter(d=>d.key===p).style("opacity")==="0.7";
            svg.selectAll(`.area`).filter(d=>d.key===p).transition().style("opacity", active?0:0.7);
          }
        });

      g.append("rect")
        .attr("width",15).attr("height",15)
        .attr("fill", p==="AQI"?"violet":colors(p));

      g.append("text")
        .attr("x",20).attr("y",12)
        .text(p.toUpperCase())
        .style("font-size","12px");
    });
  }, [data]);

  return (
    <div className="relative mt-10">
      <svg ref={svgRef}></svg>
      <div id="tooltip" 
        style={{
          position:"absolute",
          background:"#fff",
          padding:"8px 12px",
          border:"1px solid #ccc",
          borderRadius:"8px",
          boxShadow:"0 2px 6px rgba(0,0,0,0.3)",
          opacity:0,
          pointerEvents:"none"
        }}></div>
    </div>
  );
};

export default InteractiveAQIChart;
