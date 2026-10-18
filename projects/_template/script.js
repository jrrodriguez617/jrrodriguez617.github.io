// Responsive D3 line chart with tooltip, keyboard support and one annotation.
// To reuse: change CONFIG, point data.csv at your data, adjust parseRow if needed.
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const CONFIG = {
  dataUrl: "data.csv",
  xLabel: "Month",
  yLabel: "Value",
  formatValue: d3.format(",.1f"),
  formatDate: d3.timeFormat("%B %Y"),
  // Annotate the maximum by default. Replace with your own rule or a fixed index.
  pickAnnotation: (rows) => rows[d3.maxIndex(rows, (d) => d.value)],
  annotationText: "Peak",
  aria: "Line chart of monthly values from 2022 to 2025 with the peak highlighted.",
};

const parseDate = d3.timeParse("%Y-%m-%d");
const parseRow = (d) => ({ date: parseDate(d.date), value: +d.value });

const host = d3.select("#chart");
const tooltip = d3.select("#tooltip");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bisect = d3.bisector((d) => d.date).center;

let data;
let firstRender = true;

try {
  data = await d3.csv(CONFIG.dataUrl, parseRow);
} catch (err) {
  host.append("p").text("The data could not load. If you opened this file directly, run a local server (see README) and try again.");
  throw err;
}

function render() {
  host.selectAll("*").remove();
  tooltip.style("opacity", 0);

  const width = host.node().clientWidth;
  const height = Math.round(Math.max(280, Math.min(480, width * 0.55)));
  const m = { top: 28, right: 20, bottom: 40, left: 52 };

  const x = d3.scaleTime(d3.extent(data, (d) => d.date), [m.left, width - m.right]);
  const y = d3.scaleLinear([0, d3.max(data, (d) => d.value)], [height - m.bottom, m.top]).nice();

  const svg = host.append("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("width", width)
    .attr("height", height)
    .attr("tabindex", 0)
    .attr("role", "img")
    .attr("aria-label", CONFIG.aria + " Use left and right arrow keys to read values.");

  // Grid, axes
  svg.append("g").attr("class", "grid")
    .attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(y).ticks(5).tickSize(-(width - m.left - m.right)).tickFormat(""));

  svg.append("g").attr("class", "axis")
    .attr("transform", `translate(0,${height - m.bottom})`)
    .call(d3.axisBottom(x).ticks(Math.max(2, width / 100)).tickSizeOuter(0));

  svg.append("g").attr("class", "axis")
    .attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(y).ticks(5).tickSize(0))
    .call((g) => g.select(".domain").remove())
    .call((g) => g.append("text")
      .attr("x", -m.left + 4).attr("y", 12)
      .attr("text-anchor", "start")
      .text(CONFIG.yLabel));

  // Line
  const line = d3.line().x((d) => x(d.date)).y((d) => y(d.value));
  const path = svg.append("path").attr("class", "series").attr("d", line(data));

  // Annotation
  const a = CONFIG.pickAnnotation(data);
  const ax = x(a.date);
  const ay = y(a.value);
  const dot = svg.append("circle").attr("class", "mark-dot").attr("cx", ax).attr("cy", ay).attr("r", 5);
  const flip = ax > width - 120;
  const note = svg.append("text").attr("class", "mark-label")
    .attr("x", flip ? ax - 10 : ax + 10).attr("y", ay - 6)
    .attr("text-anchor", flip ? "end" : "start")
    .text(`${CONFIG.annotationText}: ${CONFIG.formatValue(a.value)}`);

  if (firstRender && !reduceMotion) {
    const len = path.node().getTotalLength();
    path.attr("stroke-dasharray", len).attr("stroke-dashoffset", len)
      .transition().duration(1200).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0)
      .on("end", () => path.attr("stroke-dasharray", null));
    [dot, note].forEach((el) => el.attr("opacity", 0).transition().delay(1000).duration(400).attr("opacity", 1));
  }
  firstRender = false;

  // Hover and keyboard focus
  const focus = svg.append("g").style("display", "none");
  focus.append("line").attr("class", "focus-line").attr("y1", m.top).attr("y2", height - m.bottom);
  focus.append("circle").attr("class", "focus-dot").attr("r", 5);

  function show(i) {
    const d = data[i];
    const px = x(d.date);
    const py = y(d.value);
    focus.style("display", null);
    focus.select("line").attr("x1", px).attr("x2", px);
    focus.select("circle").attr("cx", px).attr("cy", py);

    const box = host.node().getBoundingClientRect();
    const figBox = host.node().parentElement.getBoundingClientRect();
    tooltip
      .html(`${CONFIG.formatDate(d.date)}<strong>${CONFIG.formatValue(d.value)}</strong>`)
      .style("left", `${box.left - figBox.left + Math.min(Math.max(px, 60), width - 60)}px`)
      .style("top", `${box.top - figBox.top + py}px`)
      .style("opacity", 1);
    return i;
  }

  function hide() {
    focus.style("display", "none");
    tooltip.style("opacity", 0);
  }

  let index = null;

  svg.on("pointermove", (event) => {
    const [px] = d3.pointer(event);
    index = show(bisect(data, x.invert(px)));
  });
  svg.on("pointerleave", () => { index = null; hide(); });
  svg.on("blur", () => { index = null; hide(); });
  svg.on("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = index === null ? (step > 0 ? 0 : data.length - 1) : index + step;
    index = show(Math.max(0, Math.min(data.length - 1, next)));
  });
}

render();

let resizeTimer;
new ResizeObserver(() => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 120);
}).observe(host.node());
