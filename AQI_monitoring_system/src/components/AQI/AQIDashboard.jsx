import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const AQIDashboard = () => {
  const svgRef = useRef();
  const [data, setData] = useState([]);

  useEffect(() => {
    d3.csv("/Info/bus_2.csv").then((rawData) => {
      const parsed = rawData.map((d) => ({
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

    const metrics = [
      "temperature",
      "humidity",
      "nh3",
      "no2",
      "mq131",
      "mq7",
      "pm25",
      "pm10",
      "aqi",
    ];

    const colors = d3.scaleOrdinal()
      .domain(metrics)
      .range([
        "orange", "blue", "brown", "green", "purple", "black", "gold", "red", "violet"
      ]);

    const margin = { top: 50, right: 150, bottom: 60, left: 70 };
    const width = 1000 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    d3.select(svgRef.current).selectAll("*").remove();
    const svg = d3
      .select(svgRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleTime()
      .domain(d3.extent(data, (d) => d.timestamp))
      .range([0, width]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.aqi) * 1.2])
      .range([height, 0]);

    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x));

    svg.append("g").call(d3.axisLeft(y));

    // Line generator
    const line = d3.line()
      .x((d) => x(d.timestamp))
      .y((d) => y(d.value))
      .curve(d3.curveMonotoneX);

    // Transform data
    const metricsData = metrics.map((metric) => ({
      id: metric,
      values: data.map((d) => ({ timestamp: d.timestamp, value: d[metric] })),
    }));

    // Draw lines
    const paths = svg.selectAll(".line")
      .data(metricsData)
      .enter()
      .append("path")
      .attr("class", "line")
      .attr("fill", "none")
      .attr("stroke", (d) => colors(d.id))
      .attr("stroke-width", 2)
      .attr("d", (d) => line(d.values));

    // Tooltip
    const tooltip = d3.select("body").append("div")
      .style("position", "absolute")
      .style("background", "#fff")
      .style("padding", "8px 12px")
      .style("border", "1px solid #ccc")
      .style("border-radius", "8px")
      .style("box-shadow", "0 2px 6px rgba(0,0,0,0.3)")
      .style("visibility", "hidden");

    // Hover dots
    metricsData.forEach((metric) => {
      svg.selectAll(`.dot-${metric.id}`)
        .data(metric.values)
        .enter()
        .append("circle")
        .attr("class", `dot-${metric.id}`)
        .attr("cx", (d) => x(d.timestamp))
        .attr("cy", (d) => y(d.value))
        .attr("r", 3)
        .attr("fill", colors(metric.id))
        .attr("opacity", 0.7)
        .on("mouseover", (event, d) => {
          tooltip
            .style("visibility", "visible")
            .html(`
              <strong>${metric.id.toUpperCase()}</strong>: ${d.value}<br/>
              <span style="font-size:12px;color:#555">${d.timestamp.toLocaleString()}</span>
            `);
        })
        .on("mousemove", (event) => {
          tooltip
            .style("top", event.pageY - 30 + "px")
            .style("left", event.pageX + 15 + "px");
        })
        .on("mouseout", () => tooltip.style("visibility", "hidden"));
    });

    // Legend with toggle
    const legend = svg.append("g")
      .attr("transform", `translate(${width + 20}, 0)`);

    metricsData.forEach((metric, i) => {
      const g = legend.append("g")
        .attr("transform", `translate(0,${i * 25})`)
        .style("cursor", "pointer")
        .on("click", () => {
          const active = paths.filter((d) => d.id === metric.id).style("opacity") === "1";
          paths.filter((d) => d.id === metric.id).transition().style("opacity", active ? 0 : 1);
          svg.selectAll(`.dot-${metric.id}`).transition().style("opacity", active ? 0 : 1);
        });

      g.append("rect")
        .attr("width", 15)
        .attr("height", 15)
        .attr("fill", colors(metric.id));

      g.append("text")
        .attr("x", 20)
        .attr("y", 12)
        .style("font-size", "12px")
        .text(metric.id.toUpperCase());
    });
  }, [data]);

  return (
    <div className="flex justify-center mt-10">
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default AQIDashboard;
