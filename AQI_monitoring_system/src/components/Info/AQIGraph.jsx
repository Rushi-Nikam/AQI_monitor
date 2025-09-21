import React, { useEffect, useState, useRef } from "react";
import * as d3 from "d3";

const AQIGraph = () => {
  const [data, setData] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState("temperature");
  const [selectedDot, setSelectedDot] = useState(null); // clicked point
  const svgRef = useRef();
  const tooltipRef = useRef();
  const chartContainerRef = useRef();

  // load csv (same sampling you used)
  useEffect(() => {
    d3.csv("/Info/bus_2.csv")
      .then((sensorData) => {
        const selectedData = [];
        for (let i = 0; i < sensorData.length; i += 120) {
          selectedData.push(sensorData[i]);
        }
        const modifiedData = selectedData.map((d) => ({
          ...d,
          temperature: +d.temperature,
          humidity: +d.humidity,
          nh3: +d.nh3,
          no2: +d.no2,
          mq131: +d.mq131,
          mq7: +d.mq7,
          pm25: +d.pm25,
          pm10: +d.pm10,
          aqi: +d.aqi,
          originalTimestamp: new Date(+d.timestamp),
          timestamp: new Date(+d.timestamp).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          }),
        }));
        setData(modifiedData);
      })
      .catch((err) => console.error("CSV load error:", err));
  }, []);

  // render chart. re-run when data, selectedMetric or selectedDot changes (so highlight updates)
  useEffect(() => {
    if (!data.length) return;

    const sortedData = [...data].sort(
      (a, b) => a.originalTimestamp - b.originalTimestamp
    );

    // responsive width from container
    const container = chartContainerRef.current;
    const containerWidth = container ? container.clientWidth : 1200;
    const width = Math.max(700, containerWidth); // keep it reasonable
    const height = 500;
    const margin = { top: 30, right: 30, bottom: 60, left: 80 };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    // set viewBox so svg is responsive
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const tooltip = d3.select(tooltipRef.current);
    tooltip.style("position", "absolute");

    const xScale = d3
      .scaleTime()
      .domain(d3.extent(sortedData, (d) => d.originalTimestamp))
      .range([margin.left, width - margin.right]);

    const yMax = d3.max(sortedData, (d) => d[selectedMetric]);
    const yScale = d3
      .scaleLinear()
      .domain([0, yMax || 1])
      .nice()
      .range([height - margin.bottom, margin.top]);

    const xAxis = d3.axisBottom(xScale).ticks(d3.timeHour.every(2)).tickFormat(d3.timeFormat("%H:%M"));
    const yAxis = d3.axisLeft(yScale).ticks(8);

    // gridlines (x & y)
    svg
      .append("g")
      .attr("transform", `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).tickSize(-height + margin.top + margin.bottom).tickFormat(""))
      .selectAll("line")
      .attr("stroke", "#eee");

    svg
      .append("g")
      .attr("transform", `translate(${margin.left}, 0)`)
      .call(d3.axisLeft(yScale).tickSize(-width + margin.left + margin.right).tickFormat(""))
      .selectAll("line")
      .attr("stroke", "#eee");

    // axes
    svg.append("g").attr("transform", `translate(0, ${height - margin.bottom})`).call(xAxis);
    svg.append("g").attr("transform", `translate(${margin.left}, 0)`).call(yAxis);

    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height - 15)
      .attr("text-anchor", "middle")
      .style("font-size", "14px")
      .style("fill", "#333")
      .text("Time (HH:MM)");

    svg
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", 22)
      .attr("text-anchor", "middle")
      .style("font-size", "14px")
      .style("fill", "#333")
      .text(selectedMetric.toUpperCase());

    const dotColor = (metric) => {
      const colors = {
        temperature: "yellow",
        humidity: "pink",
        mq7: "black",
        mq131: "purple",
        no2: "green",
        nh3: "orange",
        pm25: "gold",
        pm10: "red",
        aqi: "violet",
      };
      return colors[metric] || "steelblue";
    };

    const metricsForDots =
      selectedMetric === "aqi"
        ? ["temperature", "humidity", "nh3", "no2", "mq131", "mq7", "pm25", "pm10", "aqi"]
        : [selectedMetric];

    // draw each metric's line + dots
    metricsForDots.forEach((metric) => {
      const lineGenerator = d3
        .line()
        .x((d) => xScale(d.originalTimestamp))
        .y((d) => yScale(d[metric]))
        .curve(d3.curveMonotoneX);

      svg
        .append("path")
        .datum(sortedData)
        .attr("fill", "none")
        .attr("stroke", dotColor(metric))
        .attr("stroke-width", 2.2)
        .attr("opacity", 0.9)
        .attr("d", lineGenerator);

      // Dots:
      svg
        .selectAll(`circle.${metric}`)
        .data(sortedData)
        .enter()
        .append("circle")
        .attr("class", metric)
        .attr("cx", (d) => xScale(d.originalTimestamp))
        .attr("cy", (d) => yScale(d[metric]))
        .attr("r", (d) => {
          // highlight dots that match selected timestamp
          if (selectedDot && selectedDot.originalTimestamp.getTime() === d.originalTimestamp.getTime()) return 6;
          return 3.8;
        })
        .attr("fill", dotColor(metric))
        .attr("stroke", (d) =>
          selectedDot && selectedDot.originalTimestamp.getTime() === d.originalTimestamp.getTime() ? "#222" : "none"
        )
        .attr("stroke-width", (d) =>
          selectedDot && selectedDot.originalTimestamp.getTime() === d.originalTimestamp.getTime() ? 1.8 : 0
        )
        .style("cursor", "pointer")
        .on("mouseover", (event, d) => {
          // position tooltip relative to chart container
          const containerRect = chartContainerRef.current.getBoundingClientRect();
          const [mx, my] = d3.pointer(event, chartContainerRef.current);
          tooltip
            .style("visibility", "visible")
            .style("opacity", 1)
            .style("left", `${mx + 12}px`)
            .style("top", `${my - 36}px`)
            .html(
              `<div style="padding:8px 10px; background:#fff; border-radius:6px; box-shadow:0 6px 18px rgba(0,0,0,0.12); color:#000; font-size:13px;">
                <strong>${metric.toUpperCase()}</strong>: ${d[metric]}<br/>
                <span style="font-size:12px; color:#555;">${d.timestamp}</span>
              </div>`
            );
        })
        .on("mouseout", () => {
          tooltip.style("visibility", "hidden").style("opacity", 0);
        })
        .on("click", (_, d) => {
          // store the clicked point (we include originalTimestamp so strict compare is possible)
          setSelectedDot({ ...d, clickedAtMetric: metric });
        });
    });
  }, [data, selectedMetric, selectedDot]);

  const metrics = ["temperature", "humidity", "nh3", "no2", "mq131", "mq7", "pm25", "pm10", "aqi"];

  return (
    <div className="mt-8 px-4">
      <h2 className="text-3xl lg:text-4xl font-bold text-center mb-6 text-gray-800">
        Historical Air Quality Trends
      </h2>

      {/* Buttons and Legend (unchanged) */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex flex-wrap justify-center gap-3 p-3 bg-gray-100 rounded-2xl shadow">
          {metrics.map((metric) => (
            <button
              key={metric}
              onClick={() => setSelectedMetric(metric)}
              aria-pressed={selectedMetric === metric}
              className={`px-3 py-2 rounded-lg font-semibold transition-all duration-200 ${
                selectedMetric === metric ? "bg-blue-600 text-white" : "bg-white text-gray-800 hover:bg-blue-50"
              }`}
            >
              {metric.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-4 bg-white p-3 rounded-lg shadow-sm">
          <LegendItem color="yellow" label="Temperature" />
          <LegendItem color="pink" label="Humidity" />
          <LegendItem color="orange" label="NH3" />
          <LegendItem color="green" label="NO2" />
          <LegendItem color="purple" label="MQ131" />
          <LegendItem color="black" label="MQ7" />
          <LegendItem color="gold" label="PM2.5" />
          <LegendItem color="red" label="PM10" />
          <LegendItem color="violet" label="AQI" />
        </div>
      </div>

      {/* Chart + details area */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Chart (left) */}
        <div className="flex-1 border rounded-xl shadow bg-white p-4" ref={chartContainerRef} style={{ position: "relative" }}>
          <div className="overflow-x-auto">
            <svg ref={svgRef} style={{ width: "100%", height: "auto", display: "block" }} />
          </div>

          {/* tooltip inside chart container */}
          <div
            ref={tooltipRef}
            style={{
              position: "absolute",
              pointerEvents: "none",
              visibility: "hidden",
              opacity: 0,
              transition: "opacity 0.12s ease",
              zIndex: 50,
            }}
          />
        </div>

        {/* Details (right) */}
        <div className="w-full lg:w-80 bg-white rounded-xl shadow-md p-4 border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800">Point Details</h3>
            {selectedDot && (
              <button
                onClick={() => setSelectedDot(null)}
                className="text-sm px-2 py-1 rounded-md bg-gray-100 hover:bg-gray-200"
                aria-label="Close details"
              >
                ✕
              </button>
            )}
          </div>

          {!selectedDot ? (
            <p className="text-sm text-gray-500">Click any dot on the chart to view full readings for that timestamp.</p>
          ) : (
            <div className="space-y-2 text-sm text-gray-700">
              <div className="text-xs text-gray-500">Timestamp</div>
              <div className="font-medium">{selectedDot.timestamp}</div>

              <hr className="my-2" />

              <div className="grid grid-cols-2 gap-2">
                <div className="text-gray-600">Temperature</div>
                <div className="font-semibold">{selectedDot.temperature}</div>

                <div className="text-gray-600">Humidity</div>
                <div className="font-semibold">{selectedDot.humidity}</div>

                <div className="text-gray-600">NH3</div>
                <div className="font-semibold">{selectedDot.nh3}</div>

                <div className="text-gray-600">NO2</div>
                <div className="font-semibold">{selectedDot.no2}</div>

                <div className="text-gray-600">MQ131</div>
                <div className="font-semibold">{selectedDot.mq131}</div>

                <div className="text-gray-600">MQ7</div>
                <div className="font-semibold">{selectedDot.mq7}</div>

                <div className="text-gray-600">PM2.5</div>
                <div className="font-semibold">{selectedDot.pm25}</div>

                <div className="text-gray-600">PM10</div>
                <div className="font-semibold">{selectedDot.pm10}</div>

                <div className="text-gray-600">AQI</div>
                <div className="font-semibold text-violet-600">{selectedDot.aqi}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// small LegendItem subcomponent for cleaner markup
const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className="w-4 h-4 rounded-sm" style={{ background: color }} />
    <span className="text-gray-700">{label}</span>
  </div>
);  

export default AQIGraph;
