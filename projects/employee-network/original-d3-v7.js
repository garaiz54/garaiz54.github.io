const width = 1000;
const height = 700;

const svg = d3.select("#network")
  .attr("viewBox", `0 0 ${width} ${height}`)
  .attr("preserveAspectRatio", "xMidYMid meet");

const tooltip = d3.select("#tooltip");
const topEmployeesList = d3.select("#topEmployees");
const legendContainer = d3.select("#legend");
const resetBtn = d3.select("#resetBtn");

d3.csv("Suspicious_emails.csv").then(emailData => {
  console.log("email rows loaded:", emailData.length);
  console.log("sample email row:", emailData[0]);

  d3.csv("Suspicious_calls.csv").then(callData => {
    console.log("call rows loaded:", callData.length);
    console.log("sample call row:", callData[0]);

     d3.csv("Suspicious_meetings.csv").then(meetingData => {
      console.log("meeting rows loaded:", meetingData.length);
      console.log("sample meeting row:", meetingData[0]);

   const emailLinkMap = new Map();
      const callLinkMap = new Map();
      const meetingLinkMap = new Map();

      emailData.forEach(d => {
        const source = normalizeName(d.Source);
        const target = normalizeName(d.Destination);

        if (!source || !target || source === target) return;

        const [a, b] = [source, target].sort();
        const key = `${a}|||${b}`;

        if (!emailLinkMap.has(key)) {
          emailLinkMap.set(key, {
            source: a,
            target: b,
            weight: 0,
            group: "email"
          });
        }

        emailLinkMap.get(key).weight += 1;
      });

      callData.forEach(d => {
        const source = normalizeName(d.Source);
        const target = normalizeName(d.Destination);

        if (!source || !target || source === target) return;

        const [a, b] = [source, target].sort();
        const key = `${a}|||${b}`;

        if (!callLinkMap.has(key)) {
          callLinkMap.set(key, {
            source: a,
            target: b,
            weight: 0,
            group: "call"
          });
        }

        callLinkMap.get(key).weight += 1;
      });

      meetingData.forEach(d => {
        const source = normalizeName(d.Source);
        const target = normalizeName(d.Destination);

        if (!source || !target || source === target) return;

        const [a, b] = [source, target].sort();
        const key = `${a}|||${b}`;

        if (!meetingLinkMap.has(key)) {
          meetingLinkMap.set(key, {
            source: a,
            target: b,
            weight: 0,
            group: "meeting"
          });
        }

        meetingLinkMap.get(key).weight += 1;
      });

      let links = [
        ...Array.from(emailLinkMap.values()),
        ...Array.from(callLinkMap.values()),
        ...Array.from(meetingLinkMap.values())
      ];

      const activeGroups = new Set(["email", "call", "meeting"]);

      const minimumWeight = 1;
      links = links.filter(l => l.weight >= minimumWeight);

      const nodeSet = new Set();
      links.forEach(l => {
        nodeSet.add(l.source);
        nodeSet.add(l.target);
      });

      const nodes = Array.from(nodeSet).map(id => ({
        id,
        degree: 0
      }));

      console.log("nodes created:", nodes.length);
      console.log("links created:", links.length);

      if (!nodes.length || !links.length) {
        alert("No nodes or links were created.");
        return;
      }

      const degree = {};
      nodes.forEach(n => {
        degree[n.id] = 0;
      });

      links.forEach(l => {
        degree[l.source] += 1;
        degree[l.target] += 1;
      });

      nodes.forEach(n => {
        n.degree = degree[n.id];
      });

      const radiusScale = d3.scaleLinear()
        .domain(d3.extent(nodes, d => d.degree))
        .range([6, 24]);

      const linkWidthScale = d3.scaleLinear()
        .domain(d3.extent(links, d => d.weight))
        .range([1, 5]);

      svg.selectAll("*").remove();

      const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id(d => d.id).distance(90))
        .force("charge", d3.forceManyBody().strength(-220))
        .force("center", d3.forceCenter(width / 2, height / 2))
        .force("collision", d3.forceCollide().radius(d => radiusScale(d.degree) + 3));

      const link = svg.append("g")
        .attr("class", "links")
        .selectAll("line")
        .data(links)
        .join("line")
        .attr("class", "link")
        .attr("stroke", d => {
          if (d.group === "email") return "#2563eb";
          if (d.group === "call") return "#dc2626";
          return "#16a34a";
        })
        .attr("stroke-width", d => linkWidthScale(d.weight));

      const node = svg.append("g")
        .attr("class", "nodes")
        .selectAll("circle")
        .data(nodes)
        .join("circle")
        .attr("class", "node")
        .attr("r", d => radiusScale(d.degree))
        .attr("fill", "#64748b")
        .call(drag(simulation));

      const label = svg.append("g")
        .attr("class", "labels")
        .selectAll("text")
        .data(nodes)
        .join("text")
        .attr("class", "label")
        .text(d => shortName(d.id));

      function updateVisibility() {
        link.attr("display", d => activeGroups.has(d.group) ? null : "none");

        const visibleNodeIds = new Set();

        links.forEach(l => {
          const sourceId = l.source.id ? l.source.id : l.source;
          const targetId = l.target.id ? l.target.id : l.target;

          if (activeGroups.has(l.group)) {
            visibleNodeIds.add(sourceId);
            visibleNodeIds.add(targetId);
          }
        });

        node.attr("display", d => visibleNodeIds.has(d.id) ? null : "none");
        label.attr("display", d => visibleNodeIds.has(d.id) ? null : "none");
      }

      node
        .on("mouseover", (event, d) => {
          tooltip
            .style("opacity", 1)
            .html(`<strong>${d.id}</strong><br>Connections: ${d.degree}`)
            .style("left", `${event.pageX + 12}px`)
            .style("top", `${event.pageY + 12}px`);
        })
        .on("mousemove", (event) => {
          tooltip
            .style("left", `${event.pageX + 12}px`)
            .style("top", `${event.pageY + 12}px`);
        })
        .on("mouseout", () => {
          tooltip.style("opacity", 0);
        })
        .on("click", (event, clickedNode) => {
          const connectedIds = new Set([clickedNode.id]);

          links.forEach(l => {
            const s = l.source.id ? l.source.id : l.source;
            const t = l.target.id ? l.target.id : l.target;

            if (!activeGroups.has(l.group)) return;

            if (s === clickedNode.id || t === clickedNode.id) {
              connectedIds.add(s);
              connectedIds.add(t);
            }
          });

          node.attr("opacity", d => connectedIds.has(d.id) ? 1 : 0.15);
          link.attr("opacity", d => {
            const s = d.source.id ? d.source.id : d.source;
            const t = d.target.id ? d.target.id : d.target;

            if (!activeGroups.has(d.group)) return 0;

            return (s === clickedNode.id || t === clickedNode.id) ? 1 : 0.08;
          });
          label.attr("opacity", d => connectedIds.has(d.id) ? 1 : 0.2);
        });

      function resetView() {
        node.attr("opacity", 1);
        link.attr("opacity", 1);
        label.attr("opacity", 1);
        updateVisibility();
      }

      resetBtn.on("click", resetView);
      svg.on("dblclick", resetView);

      simulation.on("tick", () => {
        link
          .attr("x1", d => d.source.x)
          .attr("y1", d => d.source.y)
          .attr("x2", d => d.target.x)
          .attr("y2", d => d.target.y);

        node
          .attr("cx", d => d.x)
          .attr("cy", d => d.y);

        label
          .attr("x", d => d.x + 8)
          .attr("y", d => d.y + 4);
      });

      const topEmployees = [...nodes]
        .sort((a, b) => b.degree - a.degree)
        .slice(0, 5);

      topEmployeesList
        .selectAll("li")
        .data(topEmployees)
        .join("li")
        .text(d => `${d.id} (${d.degree})`);

      legendContainer.html(`
        <div class="legend-item" data-group="email">
          <span class="legend-color" style="background:#2563eb;"></span>
          <span>Suspicious Email Network</span>
        </div>
        <div class="legend-item" data-group="call">
          <span class="legend-color" style="background:#dc2626;"></span>
          <span>Suspicious Calls Network</span>
        </div>
        <div class="legend-item" data-group="meeting">
          <span class="legend-color" style="background:#16a34a;"></span>
          <span>Suspicious Meetings Network</span>
        </div>
      `);

      legendContainer.selectAll(".legend-item").on("click", function () {
        const group = this.dataset.group;

        if (activeGroups.has(group)) {
          activeGroups.delete(group);
          d3.select(this).classed("inactive", true);
        } else {
          activeGroups.add(group);
          d3.select(this).classed("inactive", false);
        }

        resetView();
      });

      updateVisibility();

    }).catch(err => {
      console.error("Failed to load Suspicious_meetings.csv", err);
      alert("Failed to load Suspicious_meetings.csv");
    });

  }).catch(err => {
    console.error("Failed to load Suspicious_calls.csv", err);
    alert("Failed to load Suspicious_calls.csv");
  });

}).catch(err => {
  console.error(err);
  alert("Failed to load Suspicious_emails.csv");
});

function normalizeName(name) {
  return String(name ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function shortName(name) {
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1][0]}.`;
  }
  return name;
}

function drag(simulation) {
  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }

  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }

  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }

  return d3.drag()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended);
}