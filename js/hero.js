// Hero chart for the home page. Uses inline sample data so it needs no fetch.
// Swap `points` for your own best result, or import your project's chart.
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const points = [
  ["2022-01", 107], ["2022-04", 121], ["2022-07", 128], ["2022-10", 131],
  ["2023-01", 136], ["2023-04", 150], ["2023-07", 152], ["2023-10", 155],
  ["2024-01", 163], ["2024-04", 176], ["2024-07", 218], ["2024-10", 181],
  ["2025-01", 186], ["2025-04", 198], ["2025-07", 201], ["2025-10", 205],
].map(([d, v]) => ({ date: d3.timeParse("%Y-%m")(d), value: v }));

// The one point the chart is about.
const callout = { index: 10, label: "the one quarter worth explaining" };

const host = d3.select("#hero-chart");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let firstRender = true;

function render() {
  host.selectAll("*").remove();

  const width = host.node().clientWidth;
  const height = Math.round(Math.max(240, Math.min(420, width * 0.38)));
  const m = { top: 20, right: 16, bottom: 28, left: 40 };

  const x = d3.scaleTime(d3.extent(points, (d) => d.date), [m.left, width - m.right]);
  const y = d3.scaleLinear([0, d3.max(points, (d) => d.value)], [height - m.bottom, m.top]).nice();

  const svg = host.append("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("width", width)
    .attr("height", height)
    .attr("role", "img")
    .attr("aria-label", "Line chart of sample data with one highlighted spike.");

  svg.append("g").attr("class", "grid")
    .attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(y).ticks(4).tickSize(-(width - m.left - m.right)).tickFormat(""));

  svg.append("g").attr("class", "axis")
    .attr("transform", `translate(0,${height - m.bottom})`)
    .call(d3.axisBottom(x).ticks(Math.max(2, width / 110)).tickSizeOuter(0));

  svg.append("g").attr("class", "axis")
    .attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(y).ticks(4).tickSize(0))
    .call((g) => g.select(".domain").remove());

  const path = svg.append("path")
    .attr("class", "series")
    .attr("d", d3.line().x((d) => x(d.date)).y((d) => y(d.value))(points));

  const c = points[callout.index];
  const dot = svg.append("circle").attr("class", "mark-dot")
    .attr("cx", x(c.date)).attr("cy", y(c.value)).attr("r", 5);
  // Short leader line from the label to the point, like a note in the margin.
  const lx = x(c.date) - 12;
  const ly = y(c.value);
  const leader = svg.append("line").attr("class", "mark-leader")
    .attr("x1", lx).attr("x2", lx - 28).attr("y1", ly).attr("y2", ly);
  const label = svg.append("text").attr("class", "mark-label")
    .attr("x", lx - 34).attr("y", ly + 5)
    .attr("text-anchor", "end").text(callout.label);

  // On narrow screens the label won't fit left of the point: pin it to the
  // left edge and stretch the leader to reach the point.
  const box = label.node().getBBox();
  if (box.x < 0) {
    label.attr("x", 0).attr("text-anchor", "start");
    leader.attr("x2", Math.min(lx, box.width + 6));
  }

  // Draw the line in once, on first load only.
  if (firstRender && !reduceMotion) {
    const len = path.node().getTotalLength();
    path.attr("stroke-dasharray", len).attr("stroke-dashoffset", len)
      .transition().duration(1400).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0)
      .on("end", () => path.attr("stroke-dasharray", null));
    [dot, leader, label].forEach((el) => el.attr("opacity", 0).transition().delay(1100).duration(400).attr("opacity", 1));
  }
  firstRender = false;
}

render();

let resizeTimer;
new ResizeObserver(() => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 120);
}).observe(host.node());
