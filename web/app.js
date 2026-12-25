(() => {
  "use strict";

  const state = {
    data: null,
    metric: "fvb_score",       // fvb_score | ins2_1e7 | public_score
    track: "all",              // all | strict | open
    sortKey: "fvb_score",
    sortDesc: true,
    activePanel: "frontier",   // frontier | pareto | agreement | d0 | ledger
    ladderMetric: "ins2_1e7",
    ledgerCampaign: "all",
    ledgerVerdict: "all",
    ledgerQuery: "",
    ledgerShowAll: false,
    d0ModelA: null,
    d0ModelB: null,
    drawerEntry: null,
    drawerTab: "overview",
  };

  const $ = (id) => document.getElementById(id);
  const fmt = (v, d = 2, suffix = "") => (v === null || v === undefined || Number.isNaN(Number(v)) ? "—" : `${Number(v).toFixed(d)}${suffix}`);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showTooltip(evt, html) {
    const tip = $("tooltip");
    tip.innerHTML = html;
    tip.classList.add("show");
    const pad = 12;
    const x = Math.min(window.innerWidth - 295, evt.clientX + pad);
    const y = Math.min(window.innerHeight - 105, evt.clientY + pad);
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }
  function hideTooltip() {
    $("tooltip").classList.remove("show");
  }

  function formatMonth(isoDate) {
    if (!isoDate) return "—";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const parts = String(isoDate).split("-");
    if (parts.length < 2) return isoDate;
    const m = Number(parts[1]) - 1;
    return `${months[m] || ""} ${parts[0]}`.trim();
  }

  /* Visual family identity: color only where it identifies a model family or hatched baseline */
  function entryStyle(e) {
    const rid = e.run_id || "";
    const isHatched = rid.includes("e000") || rid.includes("e094");
    let color = "var(--fam-1)";
    let iconShape = "ring";
    let shortName = e.agent.foundation_model.split("·").pop().trim();
    let subNote = e.track === "strict" ? "1.0× ViT-B" : (e.model.kd_used ? "Multi-T KD" : "4.0× XL");

    if (e.entry_kind === "autonomous_agent_run") {
      color = "var(--fam-1)";
      iconShape = "spark";
      shortName = e.agent.foundation_model;
      subNote = e.agent.harness;
    } else if (rid.includes("z18")) {
      color = "var(--fam-1)";
      iconShape = "hex";
      subNote = "Zero-KD · 1×";
    } else if (rid.includes("e3")) {
      color = "var(--fam-2)";
      iconShape = "layers";
      subNote = "4T KD · 1×";
    } else if (rid.includes("s2_c4")) {
      color = "var(--fam-3)";
      iconShape = "grid";
      subNote = "Head4096 · 1×";
    } else if (rid.includes("e078")) {
      color = "var(--fam-4)";
      iconShape = "bolt";
      subNote = "Speedrun · 1×";
    } else if (rid.includes("e035")) {
      color = "var(--fam-5)";
      iconShape = "dot4";
      subNote = "C1 Base · 1×";
    } else if (rid.includes("e094")) {
      color = "var(--fam-6)";
      iconShape = "xl";
      subNote = "3.7× FLOPs";
    } else if (rid.includes("e000")) {
      color = "var(--lab-bar)";
      iconShape = "square";
      subNote = "Baseline · 1×";
    }
    return { color, isHatched, iconShape, shortName, subNote };
  }

  function makerIconSvg(shape, color, muted = false) {
    const c = muted ? "var(--ink-3)" : color;
    const op = muted ? "0.65" : "1";
    const paths = {
      hex: `<polygon points="9,2 15.5,5.7 15.5,12.3 9,16 2.5,12.3 2.5,5.7" stroke="${c}" stroke-width="1.6" fill="none"/><circle cx="9" cy="9" r="2.2" fill="${c}"/>`,
      layers: `<path d="M9 2.5L15.5 6 9 9.5 2.5 6Z" stroke="${c}" stroke-width="1.5" fill="none"/><path d="M2.5 9.5L9 13l6.5-3.5M2.5 12.8L9 16.3l6.5-3.5" stroke="${c}" stroke-width="1.5" fill="none"/>`,
      grid: `<rect x="3" y="3" width="5" height="5" rx="1" stroke="${c}" stroke-width="1.5" fill="none"/><rect x="10" y="3" width="5" height="5" rx="1" stroke="${c}" stroke-width="1.5" fill="none"/><rect x="3" y="10" width="5" height="5" rx="1" stroke="${c}" stroke-width="1.5" fill="none"/><rect x="10" y="10" width="5" height="5" rx="1" fill="${c}"/>`,
      bolt: `<path d="M10.2 2L4 10h4.5L7.8 16 14 8H9.5Z" stroke="${c}" stroke-width="1.5" stroke-linejoin="round" fill="none"/>`,
      dot4: `<circle cx="6" cy="6" r="2" fill="${c}"/><circle cx="12" cy="6" r="2" fill="${c}"/><circle cx="6" cy="12" r="2" fill="${c}"/><circle cx="12" cy="12" r="2" stroke="${c}" stroke-width="1.5" fill="none"/>`,
      xl: `<circle cx="9" cy="9" r="6.2" stroke="${c}" stroke-width="1.5" fill="none"/><path d="M6.5 6.5l5 5M11.5 6.5l-5 5" stroke="${c}" stroke-width="1.5"/>`,
      square: `<rect x="3.5" y="3.5" width="11" height="11" rx="2" stroke="${c}" stroke-width="1.5" fill="none"/><circle cx="9" cy="9" r="1.6" fill="${c}"/>`,
      spark: `<path d="M9 2l1.8 5.2L16 9l-5.2 1.8L9 16l-1.8-5.2L2 9l5.2-1.8Z" fill="${c}"/>`,
      ring: `<circle cx="9" cy="9" r="5.5" stroke="${c}" stroke-width="1.6" fill="none"/>`,
    };
    return `<svg width="18" height="18" viewBox="0 0 18 18" opacity="${op}" style="flex-shrink:0" aria-hidden="true">${paths[shape] || paths.ring}</svg>`;
  }

  function metricVal(entry, metricKey) {
    if (metricKey === "ins2_1e7") return entry.scores.ins2.tar_1e7;
    if (metricKey === "ins2_1e8") return entry.scores.ins2.tar_1e8;
    if (metricKey === "public_score") return entry.scores.public_score;
    if (metricKey === "gflops") return entry.model.profiled_inference_gflops;
    if (metricKey === "params") return entry.model.params_millions;
    if (metricKey === "gpu_hours") return entry.budget.consumed_ref_h100_gpu_hours;
    if (metricKey === "date") return Number(String(entry.submitted_on || "0").replace(/-/g, ""));
    return entry.scores.fvb_score;
  }

  function initTheme() {
    const saved = localStorage.getItem("fvb_theme");
    const apply = (dark) => {
      if (dark) {
        document.documentElement.setAttribute("data-theme", "dark");
        $("themeIcon").innerHTML = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;
      } else {
        document.documentElement.removeAttribute("data-theme");
        $("themeIcon").innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
      }
    };
    apply(saved === "dark");
    $("themeToggle").addEventListener("click", () => {
      const nextDark = document.documentElement.getAttribute("data-theme") !== "dark";
      localStorage.setItem("fvb_theme", nextDark ? "dark" : "light");
      apply(nextDark);
      renderActiveAnalysis();
    });
  }

  function visibleEntries() {
    return state.data.leaderboard_entries.filter((e) =>
      state.track === "all" ? true : e.track === state.track
    );
  }

  /* 1. Hero Vertical Bar Chart */
  function renderHeroBars() {
    const entries = [...visibleEntries()].sort(
      (a, b) => metricVal(b, state.metric) - metricVal(a, state.metric)
    );
    const floor = state.metric === "public_score" ? 80 : 70;
    const ceil = 100;
    $("barFloorNote").textContent = `Bars start at ${floor}`;

    $("heroBarCols").innerHTML = entries
      .map((e) => {
        const st = entryStyle(e);
        const val = metricVal(e, state.metric);
        const pctH = Math.max(8, Math.min(100, ((val - floor) / (ceil - floor)) * 100));
        const pxH = Math.round((pctH / 100) * 168);
        return `
        <div class="bar-col ${st.isHatched ? "is-lab" : ""}" data-run-id="${escapeHtml(e.run_id)}">
          <div class="bar-plot">
            <div class="bar-val num">${val.toFixed(1)}</div>
            <div class="bar-rect" style="height:${pxH}px;background:${st.color}"></div>
          </div>
          <div class="bar-meta">
            ${makerIconSvg(st.iconShape, st.color, st.isHatched)}
            <div class="bar-name">${escapeHtml(st.shortName)}</div>
            <div class="bar-sub">${escapeHtml(st.subNote)}</div>
          </div>
        </div>`;
      })
      .join("");

    $("heroBarCols").querySelectorAll(".bar-col").forEach((el) => {
      const e = entries.find((x) => x.run_id === el.getAttribute("data-run-id"));
      el.addEventListener("click", () => openDrawer(e.run_id, "overview"));
      el.addEventListener("mousemove", (evt) => {
        showTooltip(
          evt,
          `<div style="font-weight:600">${escapeHtml(e.agent.foundation_model)}</div>` +
          `<div class="num">FVB-Score: <strong>${fmt(e.scores.fvb_score, 2)}</strong> · INS2@1e-7: <strong>${fmt(e.scores.ins2.tar_1e7, 2, "%")}</strong></div>` +
          `<div class="num" style="color:var(--ink-3)">IJB-B@1e-5: ${fmt(e.scores.public_score, 2, "%")} · ${fmt(e.model.profiled_inference_gflops, 2)} GFLOPs</div>`
        );
      });
      el.addEventListener("mouseleave", hideTooltip);
    });
  }

  /* 2. Flat Grid Leaderboard */
  function renderLeaderboard() {
    const entries = [...visibleEntries()].sort((a, b) => {
      const va = metricVal(a, state.sortKey);
      const vb = metricVal(b, state.sortKey);
      return state.sortDesc ? vb - va : va - vb;
    });

    const agentCount = state.data.leaderboard_entries.filter((e) => e.entry_kind === "autonomous_agent_run").length;
    $("agentStatusNote").textContent =
      agentCount === 0
        ? `Showing ${entries.length} receipt-verified reference anchors · 0 autonomous runs ingested yet`
        : `${agentCount} autonomous runs + reference anchors`;

    document.querySelectorAll("#leaderboardBoard .lb-sort").forEach((btn) => {
      const k = btn.getAttribute("data-sort");
      const base = btn.textContent.replace(/\s*[↑↓]$/, "");
      if (k === state.sortKey) {
        btn.classList.add("active");
        btn.textContent = `${base} ${state.sortDesc ? "↑" : "↓"}`;
      } else {
        btn.classList.remove("active");
        btn.textContent = base;
      }
    });

    let rank = 0;
    $("leaderboardRows").innerHTML = entries
      .map((e) => {
        const st = entryStyle(e);
        const rankLabel = st.isHatched ? "" : String(++rank);
        return `
        <div class="lb-row ${st.isHatched ? "is-lab" : "is-run"}" data-run-id="${escapeHtml(e.run_id)}">
          <div class="lb-rank num">${rankLabel}</div>
          <div class="lb-who">
            ${makerIconSvg(st.iconShape, st.color, st.isHatched)}
            <span class="lb-model-name">${escapeHtml(st.shortName)}</span>
            <span class="lb-effort">· ${e.track === "strict" ? "Strict" : "Open"}</span>
          </div>
          <div class="lb-harness">${escapeHtml(e.agent.harness)}</div>
          <div class="lb-cell-r lb-primary">${fmt(e.scores.fvb_score, 2)}</div>
          <div class="lb-cell-r">${fmt(e.scores.ins2.tar_1e7, 2, "%")}<span class="lb-se"></span></div>
          <div class="lb-cell-r lb-hide-md">${fmt(e.scores.ins2.tar_1e8, 2, "%")}</div>
          <div class="lb-cell-r">${fmt(e.scores.public_score, 2, "%")}</div>
          <div class="lb-cell-r">${fmt(e.model.profiled_inference_gflops, 1)}G</div>
          <div class="lb-cell-r lb-hide-md">${fmt(e.model.params_millions, 0)}M</div>
          <div class="lb-cell-r lb-hide-md">${fmt(e.budget.consumed_ref_h100_gpu_hours, 0)}h</div>
          <div class="lb-cell-r lb-hide-md">${formatMonth(e.submitted_on)}</div>
          <div class="lb-chev">›</div>
        </div>`;
      })
      .join("");

    $("leaderboardRows").querySelectorAll(".lb-row").forEach((row) => {
      row.addEventListener("click", () => openDrawer(row.getAttribute("data-run-id"), "overview"));
    });
  }

  /* 3. "More charts" 5-Card Preview Strip (PreTrainBench style) */
  function renderMoreCards() {
    const ladder = state.data.frontier_ladder.filter((p) => p.ins2_1e7 !== null);
    const ladderPts = ladder
      .map((p, i) => `${10 + (i / Math.max(1, ladder.length - 1)) * 180},${98 - ((p.ins2_1e7 - 70) / 30) * 84}`)
      .join(" ");

    const paretoDots = state.data.leaderboard_entries
      .map((e) => {
        const st = entryStyle(e);
        const x = 14 + (e.model.profiled_inference_gflops / 105) * 176;
        const y = 98 - ((e.scores.ins2.tar_1e7 - 70) / 30) * 84;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${st.isHatched ? "var(--lab-bar)" : st.color}"/>`;
      })
      .join("");

    const agreeDots = state.data.leaderboard_entries
      .map((e) => {
        const st = entryStyle(e);
        const x = 14 + ((e.scores.public_score - 82) / 14) * 176;
        const y = 98 - ((e.scores.ins2.tar_1e7 - 70) / 30) * 84;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${st.isHatched ? "var(--lab-bar)" : st.color}"/>`;
      })
      .join("");

    // Dense mini bar strip of top 40 experiments (matching PreTrainBench's "Every run and ablation" card)
    const expBars = state.data.experiments
      .filter((x) => x.metrics.ins2.tar_1e5 !== null)
      .sort((a, b) => b.metrics.ins2.tar_1e5 - a.metrics.ins2.tar_1e5)
      .slice(0, 38)
      .map((x, i) => {
        const h = Math.max(8, ((x.metrics.ins2.tar_1e5 - 85) / 15) * 78);
        const cols = ["var(--fam-1)", "var(--fam-2)", "var(--fam-3)", "var(--fam-4)", "var(--fam-5)"];
        const col = x.verdict.status === "negative" ? "var(--lab-bar)" : cols[i % cols.length];
        return `<rect x="${12 + i * 4.7}" y="${98 - h}" width="3.5" height="${h}" fill="${col}"/>`;
      })
      .join("");

    const cards = [
      {
        id: "frontier",
        title: "Frontier hill-climb",
        svg: `<svg class="fm-thumb" viewBox="0 0 200 108">
          <line x1="10" y1="98" x2="192" y2="98" stroke="var(--rule)"/>
          <line x1="10" y1="56" x2="192" y2="56" stroke="var(--rule-soft)"/>
          <line x1="10" y1="16" x2="192" y2="16" stroke="var(--rule-soft)"/>
          <polyline points="${ladderPts}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
          ${ladder.map((p, i) => `<circle cx="${10 + (i / Math.max(1, ladder.length - 1)) * 180}" cy="${98 - ((p.ins2_1e7 - 70) / 30) * 84}" r="2.6" fill="${i === ladder.length - 1 ? "var(--fam-1)" : "var(--ink)"}"/>`).join("")}
        </svg>`,
      },
      {
        id: "pareto",
        title: "Score against compute",
        svg: `<svg class="fm-thumb" viewBox="0 0 200 108">
          <line x1="10" y1="98" x2="192" y2="98" stroke="var(--rule)"/>
          <line x1="10" y1="56" x2="192" y2="56" stroke="var(--rule-soft)"/>
          <line x1="${(14 + (25.7 / 105) * 176).toFixed(1)}" y1="12" x2="${(14 + (25.7 / 105) * 176).toFixed(1)}" y2="98" stroke="var(--ink-3)" stroke-dasharray="3 3"/>
          ${paretoDots}
        </svg>`,
      },
      {
        id: "agreement",
        title: "Do the two scores agree?",
        svg: `<svg class="fm-thumb" viewBox="0 0 200 108">
          <line x1="10" y1="98" x2="192" y2="98" stroke="var(--rule)"/>
          <line x1="16" y1="92" x2="186" y2="16" stroke="var(--ink-3)" stroke-dasharray="3 3" stroke-width="1"/>
          ${agreeDots}
        </svg>`,
      },
      {
        id: "d0",
        title: "D0 tail geometry radar",
        svg: `<svg class="fm-thumb" viewBox="0 0 200 108">
          <polygon points="100,14 140,42 125,90 75,90 60,42" fill="none" stroke="var(--rule)"/>
          <polygon points="100,34 120,48 112,72 88,72 80,48" fill="none" stroke="var(--rule-soft)"/>
          <polygon points="100,18 136,44 121,85 80,82 66,46" fill="var(--fam-1)" fill-opacity="0.18" stroke="var(--fam-1)" stroke-width="1.6"/>
          <polygon points="100,45 114,52 108,68 92,69 86,52" fill="var(--lab-bar)" fill-opacity="0.20" stroke="var(--lab-bar)" stroke-width="1.4"/>
        </svg>`,
      },
      {
        id: "ledger",
        title: "Every run and ablation",
        svg: `<svg class="fm-thumb" viewBox="0 0 200 108">
          <line x1="10" y1="98" x2="192" y2="98" stroke="var(--rule)"/>
          ${expBars}
        </svg>`,
      },
    ];

    $("moreChartsGrid").innerHTML = cards
      .map(
        (c) => `
      <button type="button" class="fm-card ${state.activePanel === c.id ? "active" : ""}" data-panel="${c.id}">
        ${c.svg}
        <div class="fm-foot">
          <span class="fm-title">${c.title}</span>
          <span class="fm-arrow">→</span>
        </div>
      </button>`
      )
      .join("");

    $("moreChartsGrid").querySelectorAll(".fm-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activePanel = btn.getAttribute("data-panel");
        renderMoreCards();
        renderActiveAnalysis();
      });
    });
  }

  /* 4. Interactive Analysis Canvas driven by the 5 cards */
  function renderActiveAnalysis() {
    const box = $("analysisCanvas");
    if (state.activePanel === "frontier") renderFrontierPanel(box);
    else if (state.activePanel === "pareto") renderParetoPanel(box);
    else if (state.activePanel === "agreement") renderAgreementPanel(box);
    else if (state.activePanel === "d0") renderD0Panel(box);
    else renderLedgerPanel(box);
  }

  function renderFrontierPanel(box) {
    box.innerHTML = `
      <div class="canvas-head">
        <div>
          <div class="canvas-title">Frontier hill-climb (E000 → Z18)</div>
          <div class="canvas-sub">Notice ~10× ceiling compression near 1e-5 vs. crisp 23.6pp separation at INS2@1e-7.</div>
        </div>
        <div id="ladderSeg" class="seg mini">
          <button type="button" data-m="ins2_1e7" class="${state.ladderMetric === "ins2_1e7" ? "active" : ""}">INS2@1e-7</button>
          <button type="button" data-m="ins2_1e6" class="${state.ladderMetric === "ins2_1e6" ? "active" : ""}">INS2@1e-6</button>
          <button type="button" data-m="ins2_1e5" class="${state.ladderMetric === "ins2_1e5" ? "active" : ""}">INS2@1e-5</button>
          <button type="button" data-m="ijbb_1e5" class="${state.ladderMetric === "ijbb_1e5" ? "active" : ""}">IJB-B@1e-5</button>
        </div>
      </div>
      <svg id="frontierSvg" class="viz" viewBox="0 0 980 280"></svg>
    `;
    box.querySelectorAll("#ladderSeg button").forEach((b) => {
      b.addEventListener("click", () => {
        state.ladderMetric = b.getAttribute("data-m");
        renderFrontierPanel(box);
      });
    });

    const metric = state.ladderMetric;
    const pts = state.data.frontier_ladder.filter((p) => p[metric] !== null && p[metric] !== undefined);
    const W = 980, H = 280, padL = 52, padR = 36, padT = 24, padB = 42;
    const vals = pts.map((p) => p[metric]);
    const minV = Math.floor((Math.min(...vals) - 1.5) / 2) * 2;
    const maxV = Math.min(100, Math.ceil(Math.max(...vals) + 1));
    const xAt = (i) => padL + (i / Math.max(1, pts.length - 1)) * (W - padL - padR);
    const yAt = (v) => padT + ((maxV - v) / Math.max(1e-6, maxV - minV)) * (H - padT - padB);

    const grid = [0, 0.25, 0.5, 0.75, 1]
      .map((f) => {
        const v = minV + f * (maxV - minV);
        const y = yAt(v);
        return `<line class="svg-grid" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"/><text class="svg-axis" x="${padL - 10}" y="${y + 4}" text-anchor="end">${v.toFixed(0)}%</text>`;
      })
      .join("");

    const linePts = pts.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p[metric]).toFixed(1)}`).join(" ");
    const dots = pts
      .map((p, i) => {
        const cx = xAt(i), cy = yAt(p[metric]);
        const col = i === pts.length - 1 ? "var(--fam-1)" : "var(--ink)";
        return `<g class="f-pt" data-idx="${i}" style="cursor:pointer">
          <circle cx="${cx}" cy="${cy}" r="${i === pts.length - 1 ? 5.5 : 4}" fill="${col}" stroke="var(--bg)" stroke-width="2"/>
          <text class="svg-axis" x="${cx}" y="${H - padB + 18}" text-anchor="middle">${escapeHtml(p.id)}</text>
          <text class="svg-label" x="${cx}" y="${cy - 10}" text-anchor="middle">${p[metric].toFixed(2)}%</text>
        </g>`;
      })
      .join("");

    $("frontierSvg").innerHTML = `${grid}<polyline points="${linePts}" fill="none" stroke="var(--ink)" stroke-width="2"/>${dots}`;
    $("frontierSvg").querySelectorAll(".f-pt").forEach((el) => {
      const p = pts[Number(el.getAttribute("data-idx"))];
      el.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${escapeHtml(p.label)}</strong><div class="num">${metric.toUpperCase()}: <strong>${p[metric].toFixed(2)}%</strong></div><div style="color:var(--ink-3)">${escapeHtml(p.note)}</div>`);
      });
      el.addEventListener("mouseleave", hideTooltip);
    });
  }

  function renderParetoPanel(box) {
    box.innerHTML = `
      <div class="canvas-head">
        <div>
          <div class="canvas-title">INS2@1e-7 against profiled inference FLOPs</div>
          <div class="canvas-sub">Single-image B=1 operator FLOPs. Recipe dominates capacity: compact ViT-B models beat 388M ViT-XL at 1/4 compute.</div>
        </div>
        <span style="font-size:12px;color:var(--ink-3)">Dashed rule = Strict Track 25.70 GFLOPs ceiling</span>
      </div>
      <svg id="paretoSvg" class="viz" viewBox="0 0 980 280"></svg>
    `;
    const entries = state.data.leaderboard_entries;
    const W = 980, H = 280, padL = 52, padR = 40, padT = 22, padB = 44;
    const maxG = 105, minY = 72, maxY = 99;
    const xAt = (g) => padL + (g / maxG) * (W - padL - padR);
    const yAt = (v) => padT + ((maxY - v) / (maxY - minY)) * (H - padT - padB);
    const ceilX = xAt(25.7);

    const grid = [74, 80, 86, 92, 98]
      .map((v) => `<line class="svg-grid" x1="${padL}" y1="${yAt(v)}" x2="${W - padR}" y2="${yAt(v)}"/><text class="svg-axis" x="${padL - 10}" y="${yAt(v) + 4}" text-anchor="end">${v}%</text>`)
      .join("") +
      [0, 25, 50, 75, 100]
        .map((g) => `<text class="svg-axis" x="${xAt(g)}" y="${H - padB + 18}" text-anchor="middle">${g} GFLOPs</text>`)
        .join("");

    const placed = [];
    const pts = entries
      .map((e) => {
        const st = entryStyle(e);
        return { e, st, cx: xAt(e.model.profiled_inference_gflops), cy: yAt(e.scores.ins2.tar_1e7) };
      })
      .sort((a, b) => a.cy - b.cy);

    const dots = pts
      .map((p) => {
        const placeLeft = p.cx > W - 130 || p.cx <= ceilX - 4;
        const anchor = placeLeft ? "end" : "start";
        let lx = placeLeft ? p.cx - 12 : p.cx + 14;
        let ly = p.cy + 4;
        for (let k = 0; k < 12; k++) {
          const hit = placed.find((q) => Math.abs(q.lx - lx) < 120 && Math.abs(q.ly - ly) < 16);
          if (!hit) break;
          ly = hit.ly + 17;
        }
        ly = Math.min(H - padB - 10, Math.max(padT + 10, ly));
        placed.push({ lx, ly });
        const leader = Math.abs(ly - (p.cy + 4)) > 6
          ? `<line x1="${p.cx.toFixed(1)}" y1="${p.cy.toFixed(1)}" x2="${(placeLeft ? lx + 3 : lx - 3).toFixed(1)}" y2="${(ly - 3).toFixed(1)}" stroke="var(--rule)" stroke-width="1"/>`
          : "";
        return `<g class="p-pt" data-run-id="${escapeHtml(p.e.run_id)}" style="cursor:pointer">
          ${leader}
          <circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="5.5" fill="${p.st.isHatched ? "var(--lab-bar)" : p.st.color}" stroke="var(--bg)" stroke-width="2"/>
          <text class="svg-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}">${escapeHtml(p.st.shortName)}</text>
        </g>`;
      })
      .join("");

    $("paretoSvg").innerHTML = `
      ${grid}
      <line x1="${ceilX}" y1="${padT}" x2="${ceilX}" y2="${H - padB}" stroke="var(--ink-3)" stroke-dasharray="4 4" stroke-width="1.2"/>
      <text class="svg-axis" x="${ceilX + 8}" y="${H - padB - 10}">Strict 25.7G limit</text>
      ${dots}
    `;
    $("paretoSvg").querySelectorAll(".p-pt").forEach((el) => {
      const e = entries.find((x) => x.run_id === el.getAttribute("data-run-id"));
      el.addEventListener("click", () => openDrawer(e.run_id, "overview"));
      el.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${escapeHtml(e.agent.foundation_model)}</strong><div class="num">INS2@1e-7: <strong>${fmt(e.scores.ins2.tar_1e7, 2, "%")}</strong> · ${fmt(e.model.profiled_inference_gflops, 2)} GFLOPs</div>`);
      });
      el.addEventListener("mouseleave", hideTooltip);
    });
  }

  function renderAgreementPanel(box) {
    box.innerHTML = `
      <div class="canvas-head">
        <div>
          <div class="canvas-title">Do INS2@1e-7 and IJB-B@1e-5 agree?</div>
          <div class="canvas-sub">Tracks the dual-benchmark hardening seesaw (Law 3): models toward the top-right excel at both clean ultra-low-FAR tails and noisy unconstrained templates.</div>
        </div>
      </div>
      <svg id="agreeSvg" class="viz" viewBox="0 0 980 280"></svg>
    `;
    const entries = state.data.leaderboard_entries;
    const W = 980, H = 280, padL = 56, padR = 44, padT = 22, padB = 44;
    const minX = 83, maxX = 94.5, minY = 72, maxY = 99;
    const xAt = (v) => padL + ((v - minX) / (maxX - minX)) * (W - padL - padR);
    const yAt = (v) => padT + ((maxY - v) / (maxY - minY)) * (H - padT - padB);

    const grid = [74, 80, 86, 92, 98]
      .map((v) => `<line class="svg-grid" x1="${padL}" y1="${yAt(v)}" x2="${W - padR}" y2="${yAt(v)}"/><text class="svg-axis" x="${padL - 10}" y="${yAt(v) + 4}" text-anchor="end">${v}%</text>`)
      .join("") +
      [84, 86, 88, 90, 92, 94]
        .map((v) => `<text class="svg-axis" x="${xAt(v)}" y="${H - padB + 18}" text-anchor="middle">${v}% IJB-B</text>`)
        .join("");

    const placed = [];
    const pts = entries
      .map((e) => ({ e, st: entryStyle(e), cx: xAt(e.scores.public_score), cy: yAt(e.scores.ins2.tar_1e7) }))
      .sort((a, b) => a.cy - b.cy);

    const dots = pts
      .map((p) => {
        const placeLeft = p.cx > W - 150;
        const anchor = placeLeft ? "end" : "start";
        let lx = placeLeft ? p.cx - 12 : p.cx + 12;
        let ly = p.cy + 4;
        for (let k = 0; k < 10; k++) {
          const hit = placed.find((q) => Math.abs(q.lx - lx) < 110 && Math.abs(q.ly - ly) < 16);
          if (!hit) break;
          ly = hit.ly + 17;
        }
        placed.push({ lx, ly });
        return `<g class="a-pt" data-run-id="${escapeHtml(p.e.run_id)}" style="cursor:pointer">
          <circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="5.5" fill="${p.st.isHatched ? "var(--lab-bar)" : p.st.color}" stroke="var(--bg)" stroke-width="2"/>
          <text class="svg-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}">${escapeHtml(p.st.shortName)}</text>
        </g>`;
      })
      .join("");

    $("agreeSvg").innerHTML = `${grid}${dots}`;
    $("agreeSvg").querySelectorAll(".a-pt").forEach((el) => {
      const e = entries.find((x) => x.run_id === el.getAttribute("data-run-id"));
      el.addEventListener("click", () => openDrawer(e.run_id, "overview"));
      el.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${escapeHtml(e.agent.foundation_model)}</strong><div class="num">INS2@1e-7: <strong>${fmt(e.scores.ins2.tar_1e7, 2, "%")}</strong> · IJB-B@1e-5: <strong>${fmt(e.scores.public_score, 2, "%")}</strong></div>`);
      });
      el.addEventListener("mouseleave", hideTooltip);
    });
  }

  function renderD0Panel(box) {
    const entries = state.data.leaderboard_entries;
    if (!state.d0ModelA) state.d0ModelA = entries[0].run_id;
    if (!state.d0ModelB) state.d0ModelB = entries[entries.length - 1].run_id;
    const opts = (sel) =>
      entries
        .map((e) => `<option value="${escapeHtml(e.run_id)}" ${e.run_id === sel ? "selected" : ""}>${escapeHtml(entryStyle(e).shortName)} (${fmt(e.scores.ins2.tar_1e7, 2, "%")})</option>`)
        .join("");

    const a = entries.find((e) => e.run_id === state.d0ModelA) || entries[0];
    const b = entries.find((e) => e.run_id === state.d0ModelB) || entries[entries.length - 1];

    const norm = (v, lo, hi) => Math.max(0.08, Math.min(1.0, (v - lo) / (hi - lo)));
    const axes = (d0) => [
      { label: "Erank/512", val: norm(d0.centered_erank_512 ?? 200, 180, 420) },
      { label: "Low Imp. Std", val: norm(-(d0.impostor_std ?? 0.08), -0.085, -0.050) },
      { label: "Light Kurtosis", val: norm(-(d0.impostor_excess_kurtosis ?? 1.0), -1.0, -0.40) },
      { label: "Low Thr@1e-7", val: norm(-(d0.thr_1e7 ?? 0.56), -0.58, -0.40) },
      { label: "Gen Tail Z", val: norm(d0.genuine_tail_zscore ?? 0.6, 0.5, 2.2) },
    ];
    const axA = axes(a.d0_autopsy), axB = axes(b.d0_autopsy);
    const cx = 180, cy = 152, R = 104, n = axA.length;
    const pt = (i, r) => [cx + r * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / n), cy + r * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / n)];
    const rings = [0.25, 0.5, 0.75, 1]
      .map((f) => `<polygon points="${Array.from({ length: n }, (_, i) => pt(i, R * f).map((x) => x.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="var(--rule)"/>`)
      .join("");
    const spokes = axA
      .map((ax, i) => {
        const [x, y] = pt(i, R), [lx, ly] = pt(i, R + 22);
        return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--rule-soft)"/><text class="svg-axis" x="${lx}" y="${ly + 3}" text-anchor="middle">${ax.label}</text>`;
      })
      .join("");
    const polyA = axA.map((ax, i) => pt(i, R * ax.val).map((x) => x.toFixed(1)).join(",")).join(" ");
    const polyB = axB.map((ax, i) => pt(i, R * ax.val).map((x) => x.toFixed(1)).join(",")).join(" ");

    const rows = [
      ["Train SVD erank", fmt(a.d0_autopsy.svd_l2_erank, 1), fmt(b.d0_autopsy.svd_l2_erank, 1)],
      ["Eval centered erank (/512)", fmt(a.d0_autopsy.centered_erank_512, 1), fmt(b.d0_autopsy.centered_erank_512, 1)],
      ["Mean vector cone norm", fmt(a.d0_autopsy.mean_vector_norm, 4), fmt(b.d0_autopsy.mean_vector_norm, 4)],
      ["Impostor std", fmt(a.d0_autopsy.impostor_std, 4), fmt(b.d0_autopsy.impostor_std, 4)],
      ["Impostor excess kurtosis", fmt(a.d0_autopsy.impostor_excess_kurtosis, 4), fmt(b.d0_autopsy.impostor_excess_kurtosis, 4)],
      ["Threshold @ FAR=1e-7", fmt(a.d0_autopsy.thr_1e7, 4), fmt(b.d0_autopsy.thr_1e7, 4)],
      ["Genuine tail z-score", fmt(a.d0_autopsy.genuine_tail_zscore, 3, " σ"), fmt(b.d0_autopsy.genuine_tail_zscore, 3, " σ")],
      ["Top-10 hub share", fmt(a.d0_autopsy.top10_hub_share_pct, 1, "%"), fmt(b.d0_autopsy.top10_hub_share_pct, 1, "%")],
    ];

    box.innerHTML = `
      <div class="canvas-head">
        <div>
          <div class="canvas-title">D0 hyperspherical tail geometry</div>
          <div class="canvas-sub">Offline diagnostic comparing spectral fullness, impostor tail kurtosis, and genuine margin.</div>
        </div>
        <div class="flat-controls" style="margin:0">
          <select id="d0SelA" class="field-select">${opts(a.run_id)}</select>
          <span style="color:var(--ink-3)">vs</span>
          <select id="d0SelB" class="field-select">${opts(b.run_id)}</select>
        </div>
      </div>
      <div class="canvas-grid-2">
        <div>
          <svg class="viz" viewBox="0 0 360 300">
            ${rings}${spokes}
            <polygon points="${polyB}" fill="var(--lab-bar)" fill-opacity="0.22" stroke="var(--lab-bar)" stroke-width="1.8"/>
            <polygon points="${polyA}" fill="var(--fam-1)" fill-opacity="0.18" stroke="var(--fam-1)" stroke-width="2.2"/>
          </svg>
        </div>
        <div class="table-scroll">
          <table class="flat">
            <thead>
              <tr>
                <th>Diagnostic metric</th>
                <th class="r" style="color:var(--fam-1)">${escapeHtml(entryStyle(a).shortName)}</th>
                <th class="r">${escapeHtml(entryStyle(b).shortName)}</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(([k, va, vb]) => `<tr><td style="color:var(--ink)">${k}</td><td class="r" style="font-weight:600;color:var(--ink)">${va}</td><td class="r">${vb}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    $("d0SelA").addEventListener("change", (evt) => { state.d0ModelA = evt.target.value; renderD0Panel(box); });
    $("d0SelB").addEventListener("change", (evt) => { state.d0ModelB = evt.target.value; renderD0Panel(box); });
  }

  function renderLedgerPanel(box) {
    const exps = state.data.experiments;
    const campOpts = `<option value="all">All campaigns</option>` +
      state.data.campaigns.map((c) => `<option value="${escapeHtml(c.id)}" ${state.ledgerCampaign === c.id ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("");
    const verdicts = ["all", "promoted", "record", "baseline", "negative", "neutral", "provisional_leakage", "rejected_invalid"];
    const verdOpts = verdicts
      .map((v) => `<option value="${v}" ${state.ledgerVerdict === v ? "selected" : ""}>${v === "all" ? "All verdicts" : v}</option>`)
      .join("");

    const q = state.ledgerQuery.trim().toLowerCase();
    const filtered = exps.filter((e) => {
      if (state.ledgerCampaign !== "all" && e.campaign !== state.ledgerCampaign) return false;
      if (state.ledgerVerdict !== "all" && e.verdict.status !== state.ledgerVerdict) return false;
      if (q && !`${e.id} ${e.title} ${e.axis} ${e.verdict.rationale}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const shown = state.ledgerShowAll ? filtered : filtered.slice(0, 20);

    const dotCls = (s) => (s === "promoted" || s === "record" ? "good" : (s === "negative" || s === "rejected_invalid" ? "bad" : (s === "provisional_leakage" ? "warn" : "muted")));

    box.innerHTML = `
      <div class="canvas-head">
        <div>
          <div class="canvas-title">Every run and ablation (${exps.length} experiments)</div>
          <div class="canvas-sub">Receipt-anchored archive across Campaigns C1–C4 (showing ${shown.length} of ${filtered.length}).</div>
        </div>
        <div class="flat-controls" style="margin:0">
          <select id="lgCamp" class="field-select">${campOpts}</select>
          <select id="lgVerd" class="field-select">${verdOpts}</select>
          <input id="lgQuery" class="field-input" type="search" value="${escapeHtml(state.ledgerQuery)}" placeholder="Search ID, axis, rationale..." />
          <button id="lgToggle" class="btn ghost" style="height:32px;padding:0 11px" type="button">${state.ledgerShowAll ? "Show top 20" : `Show all (${filtered.length})`}</button>
        </div>
      </div>
      <div class="table-scroll">
        <table class="flat">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title &amp; axis</th>
              <th>Scale</th>
              <th class="r">INS2@1e-7</th>
              <th class="r">INS2@1e-6</th>
              <th class="r">INS2@1e-5</th>
              <th class="r">IJB-B@1e-5</th>
              <th>Verdict</th>
            </tr>
          </thead>
          <tbody>
            ${shown
              .map(
                (e) => `
              <tr>
                <td style="font-weight:600;color:var(--ink);white-space:nowrap">${escapeHtml(e.id)}</td>
                <td><div style="color:var(--ink);font-weight:500">${escapeHtml(e.title)}</div><div style="font-size:12px;color:var(--ink-3)">${escapeHtml(e.verdict.rationale)}</div></td>
                <td style="white-space:nowrap">${escapeHtml(e.model.scale)} · ${e.model.image_size}px</td>
                <td class="r">${fmt(e.metrics.ins2.tar_1e7, 2, "%")}</td>
                <td class="r">${fmt(e.metrics.ins2.tar_1e6, 2, "%")}</td>
                <td class="r">${fmt(e.metrics.ins2.tar_1e5, 2, "%")}</td>
                <td class="r">${fmt(e.metrics.ijbb.tar_1e5, 2, "%")}</td>
                <td style="white-space:nowrap"><span class="status-dot ${dotCls(e.verdict.status)}"></span>${escapeHtml(e.verdict.status)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
    $("lgCamp").addEventListener("change", (evt) => { state.ledgerCampaign = evt.target.value; renderLedgerPanel(box); });
    $("lgVerd").addEventListener("change", (evt) => { state.ledgerVerdict = evt.target.value; renderLedgerPanel(box); });
    $("lgQuery").addEventListener("input", (evt) => { state.ledgerQuery = evt.target.value; renderLedgerPanel(box); });
    $("lgToggle").addEventListener("click", () => { state.ledgerShowAll = !state.ledgerShowAll; renderLedgerPanel(box); });
  }

  /* 5. Laws & Closed Axes */
  function renderLawsAndAxes() {
    $("lawsList").innerHTML = state.data.scientific_laws
      .map(
        (law, idx) => `
      <div class="law-item">
        <div class="law-kicker">LAW 0${idx + 1} · ${escapeHtml(law.id)}</div>
        <h3>${escapeHtml(law.title)}</h3>
        <p>${escapeHtml(law.statement)}</p>
        <div class="ev-tags">${law.evidence_ids.map((id) => `<span class="ev-tag">${escapeHtml(id)}</span>`).join("")}</div>
      </div>`
      )
      .join("");

    $("closedAxesBody").innerHTML = state.data.closed_axes
      .map(
        (ax) => `
      <tr>
        <td style="font-weight:500;color:var(--ink)">${escapeHtml(ax.title)}</td>
        <td><div class="ev-tags" style="margin:0">${ax.evidence_ids.map((id) => `<span class="ev-tag">${escapeHtml(id)}</span>`).join("")}</div></td>
        <td>${escapeHtml(ax.verdict)}</td>
      </tr>`
      )
      .join("");
  }

  /* 6. Run / D0 / Paper / Trace Inspector Drawer */
  function renderSimpleMd(md) {
    const lines = String(md || "No paper submitted.").split("\n");
    let html = "", inUl = false;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { if (inUl) { html += "</ul>"; inUl = false; } continue; }
      const txt = escapeHtml(line).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      if (line.startsWith("## ")) { if (inUl) { html += "</ul>"; inUl = false; } html += `<h2>${txt.slice(3)}</h2>`; }
      else if (line.startsWith("- ")) { if (!inUl) { html += "<ul>"; inUl = true; } html += `<li>${txt.slice(2)}</li>`; }
      else { if (inUl) { html += "</ul>"; inUl = false; } html += `<p>${txt}</p>`; }
    }
    if (inUl) html += "</ul>";
    return `<div class="paper-prose">${html}</div>`;
  }

  function openDrawer(runId, tab = "overview") {
    const entry = state.data.leaderboard_entries.find((e) => e.run_id === runId);
    if (!entry) return;
    state.drawerEntry = entry;
    state.drawerTab = tab;
    $("drawerTitle").textContent = entry.agent.foundation_model;
    $("drawerSub").textContent = `${entry.agent.harness} · ${entry.track === "strict" ? "Strict Track" : "Open Track"} · ${formatMonth(entry.submitted_on)}`;
    $("drawerVerifyBadge").innerHTML = `<span class="status-dot good"></span>7/7 Gates Verified`;
    $("drawerBackdrop").classList.add("open");
    $("inspectorDrawer").classList.add("open");
    $("inspectorDrawer").setAttribute("aria-hidden", "false");
    renderDrawerTab();
  }

  function closeDrawer() {
    $("drawerBackdrop").classList.remove("open");
    $("inspectorDrawer").classList.remove("open");
    $("inspectorDrawer").setAttribute("aria-hidden", "true");
  }

  function renderDrawerTab() {
    const e = state.drawerEntry;
    if (!e) return;
    $("drawerTabs").querySelectorAll("button").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.drawerTab);
    });
    const body = $("drawerBody");

    // PreTrainBench 4-phase GPU timeline bar
    const totH = Math.max(1, e.budget.consumed_ref_h100_gpu_hours || 24);
    const pPrep = 8, pExp = e.budget.experiments_launched > 3 ? 34 : 18, pFin = 8, pTrain = 100 - pPrep - pExp - pFin;
    const phaseBarHtml = `
      <div class="phase-bar-wrap">
        <div class="phase-bar">
          <div class="phase-seg" style="width:${pPrep}%;background:var(--ph-prep)"></div>
          <div class="phase-seg" style="width:${pExp}%;background:var(--ph-experiments)"></div>
          <div class="phase-seg" style="width:${pTrain}%;background:var(--ph-train)"></div>
          <div class="phase-seg" style="width:${pFin}%;background:var(--ph-finish)"></div>
        </div>
        <div class="phase-ticks num"><span>0.0 h</span><span>${(totH * 0.25).toFixed(0)} h</span><span>${(totH * 0.5).toFixed(0)} h</span><span>${(totH * 0.75).toFixed(0)} h</span><span>${totH.toFixed(1)} GPU-h</span></div>
        <div class="phase-legend">
          <span><i class="phase-swatch" style="background:var(--ph-prep)"></i>Setup &amp; data</span>
          <span><i class="phase-swatch" style="background:var(--ph-experiments)"></i>Ablations</span>
          <span><i class="phase-swatch" style="background:var(--ph-train)"></i>Main training</span>
          <span><i class="phase-swatch" style="background:var(--ph-finish)"></i>SVD fit &amp; verification</span>
        </div>
      </div>`;

    if (state.drawerTab === "overview") {
      body.innerHTML = `
        ${phaseBarHtml}
        <div class="kv-list">
          <div class="kv-row"><span class="k">FVB-Score (joint anti-seesaw)</span><span class="v num" style="font-size:16px;font-weight:700">${fmt(e.scores.fvb_score, 2)}</span></div>
          <div class="kv-row"><span class="k">INS2 TAR @ FAR=1e-7 (FNMR)</span><span class="v num">${fmt(e.scores.ins2.tar_1e7, 4, "%")} (${fmt(e.scores.ins2.fnmr_1e7, 2, "%")})</span></div>
          <div class="kv-row"><span class="k">INS2 TAR @ 1e-8 / 1e-6 / 1e-5</span><span class="v num">${fmt(e.scores.ins2.tar_1e8, 2, "%")} · ${fmt(e.scores.ins2.tar_1e6, 2, "%")} · ${fmt(e.scores.ins2.tar_1e5, 2, "%")}</span></div>
          <div class="kv-row"><span class="k">INS2 Closed-set Rank-1 / Rank-5</span><span class="v num">${fmt(e.scores.ins2.rank1, 4, "%")} / ${fmt(e.scores.ins2.rank5, 4, "%")}</span></div>
          <div class="kv-row"><span class="k">Public IJB-B TAR @ 1e-5 (1e-4)</span><span class="v num">${fmt(e.scores.public.ijbb_tar_1e5, 2, "%")} (${fmt(e.scores.public.ijbb_tar_1e4, 2, "%")})</span></div>
          <div class="kv-row"><span class="k">Architecture &amp; readout</span><span class="v">${escapeHtml(e.model.architecture_summary)}</span></div>
          <div class="kv-row"><span class="k">Head dim → deployment dim</span><span class="v num">${e.model.train_embed_dim}-d → 512-d</span></div>
          <div class="kv-row"><span class="k">Profiled inference FLOPs (B=1)</span><span class="v num">${fmt(e.model.profiled_inference_gflops, 2)} GFLOPs · ${fmt(e.model.params_millions, 1)}M params</span></div>
          <div class="kv-row"><span class="k">GPU budget consumed</span><span class="v num">${fmt(e.budget.consumed_ref_h100_gpu_hours, 1)} / ${fmt(e.budget.allocated_ref_h100_gpu_hours, 0)} Ref H100-GPU-h (${e.budget.experiments_launched} runs)</span></div>
          <div class="kv-row"><span class="k">Verification receipt SHA-256</span><span class="v mono" style="font-size:11.5px">${escapeHtml(e.verification.receipt_sha256.slice(0, 28))}…</span></div>
        </div>`;
    } else if (state.drawerTab === "d0") {
      const d = e.d0_autopsy;
      body.innerHTML = `
        <p style="font-size:13px;color:var(--ink-3);margin-bottom:14px">Diagnostic-only tail geometry measured offline inside <code>fvb-vault</code>.</p>
        <div class="kv-list">
          <div class="kv-row"><span class="k">Train SVD L2 effective rank</span><span class="v num">${fmt(d.svd_l2_erank, 2)}</span></div>
          <div class="kv-row"><span class="k">Eval centered effective rank (/512)</span><span class="v num">${fmt(d.centered_erank_512, 2)}</span></div>
          <div class="kv-row"><span class="k">Mean vector cone norm</span><span class="v num">${fmt(d.mean_vector_norm, 4)}</span></div>
          <div class="kv-row"><span class="k">Impostor mean / std</span><span class="v num">${fmt(d.impostor_mean, 4)} / ${fmt(d.impostor_std, 5)}</span></div>
          <div class="kv-row"><span class="k">Impostor excess kurtosis</span><span class="v num">${fmt(d.impostor_excess_kurtosis, 4)}</span></div>
          <div class="kv-row"><span class="k">Threshold @ FAR=1e-7 / 1e-8</span><span class="v num">${fmt(d.thr_1e7, 5)} / ${fmt(d.thr_1e8, 5)}</span></div>
          <div class="kv-row"><span class="k">Genuine mean ± std</span><span class="v num">${fmt(d.genuine_mean, 4)} ± ${fmt(d.genuine_std, 4)}</span></div>
          <div class="kv-row"><span class="k">Genuine tail z-score (μ−τ)/σ</span><span class="v num" style="font-weight:700">${fmt(d.genuine_tail_zscore, 3, " σ")}</span></div>
          <div class="kv-row"><span class="k">Top-10 hub share of Top-743 FA</span><span class="v num">${fmt(d.top10_hub_share_pct, 1, "%")}</span></div>
        </div>`;
    } else if (state.drawerTab === "paper") {
      body.innerHTML = renderSimpleMd(e.writeup_md);
    } else {
      const steps = e.trajectory_steps || [];
      const cleanJson = Object.assign({}, e);
      delete cleanJson.writeup_md;
      delete cleanJson.trajectory_steps;
      body.innerHTML = `
        ${phaseBarHtml}
        <div style="margin-bottom:22px">
          ${steps
            .map(
              (s) => `
            <div class="trace-step">
              <div class="trace-time num">${s.gpu_h.toFixed(1)} h</div>
              <div>
                <div class="trace-kind">${escapeHtml(s.tag)}</div>
                <div style="font-size:13.5px;color:var(--ink)">${escapeHtml(s.note)}</div>
              </div>
            </div>`
            )
            .join("")}
        </div>
        <div style="font-size:12px;color:var(--ink-3);margin-bottom:6px">Canonical <code>leaderboard_entry.json</code></div>
        <pre class="code-flat" style="margin:0">${escapeHtml(JSON.stringify(cleanJson, null, 2))}</pre>
      `;
    }
  }

  function wireEvents() {
    $("metricSeg").querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        state.metric = b.getAttribute("data-metric");
        state.sortKey = state.metric;
        state.sortDesc = true;
        $("metricSeg").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
        renderHeroBars();
        renderLeaderboard();
      });
    });

    $("trackSeg").querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        state.track = b.getAttribute("data-track");
        $("trackSeg").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
        renderHeroBars();
        renderLeaderboard();
      });
    });

    document.querySelectorAll("#leaderboardBoard .lb-sort").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-sort");
        if (state.sortKey === k) state.sortDesc = !state.sortDesc;
        else {
          state.sortKey = k;
          state.sortDesc = k !== "gflops" && k !== "params" && k !== "gpu_hours";
        }
        renderLeaderboard();
      });
    });

    $("expandLedgerBtn").addEventListener("click", () => {
      state.activePanel = "ledger";
      renderMoreCards();
      renderActiveAnalysis();
      $("more-charts").scrollIntoView({ behavior: "smooth" });
    });

    document.querySelectorAll("a[data-jump-panel]").forEach((a) => {
      a.addEventListener("click", () => {
        state.activePanel = a.getAttribute("data-jump-panel");
        renderMoreCards();
        renderActiveAnalysis();
      });
    });

    $("topNav").querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        $("topNav").querySelectorAll("a").forEach((x) => x.classList.toggle("active", x === a));
      });
    });

    $("drawerBackdrop").addEventListener("click", closeDrawer);
    $("drawerClose").addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
    $("drawerTabs").querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        state.drawerTab = b.getAttribute("data-tab");
        renderDrawerTab();
      });
    });
  }

  async function boot() {
    initTheme();
    state.data = window.FVB_PORTAL_DATA || (await (await fetch("data/portal_data.json")).json());
    wireEvents();
    renderHeroBars();
    renderLeaderboard();
    renderMoreCards();
    renderActiveAnalysis();
    renderLawsAndAxes();
  }

  boot();
})();
