// Sparklines for the project index. Each `.spark` element lists its values in
// data-spark="1,2,3". The last point gets a dot.
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const w = 112;
const h = 30;
const pad = 3;

document.querySelectorAll("[data-spark]").forEach((el) => {
  const values = el.dataset.spark.split(",").map(Number);
  const x = d3.scaleLinear([0, values.length - 1], [pad, w - pad]);
  const y = d3.scaleLinear(d3.extent(values), [h - pad, pad]);
  const last = values.length - 1;

  const svg = d3.select(el).append("svg")
    .attr("viewBox", [0, 0, w, h])
    .attr("width", w)
    .attr("height", h)
    .attr("aria-hidden", "true");

  svg.append("path").attr("class", "spark-line")
    .attr("d", d3.line((d, i) => x(i), y)(values));
  svg.append("circle").attr("class", "spark-dot")
    .attr("cx", x(last)).attr("cy", y(values[last])).attr("r", 2.5);
});
