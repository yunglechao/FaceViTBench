"use strict";
const { archive, summaries, as_of } = window.FVB_EXPERIMENTS;
const records = [...archive, ...summaries];
const byId = new Map(records.map(r => [r.id, r]));
const recent = summaries.filter(r => /^Z(2[1-9]|30)[A-Z]?$/.test(r.id));
const fields = {
  ins2_1e7: "INS2 10⁻⁷", ins2_1e8: "INS2 10⁻⁸", ins2_1e6: "INS2 10⁻⁶",
  ins2_1e5: "INS2 10⁻⁵", ijbb_1e5: "IJB‑B 10⁻⁵", rank1: "Rank-1", rank5: "Rank-5"
};
const milestones = ["E000","E011","E035","E060","E078","S0_A1","S1_B3","S2_C4","Z18","Z23","Z25","Z29"].map(id => byId.get(id));
const best = key => recent.reduce((a, b) => a[key] > b[key] ? a : b);
$("archiveDescription").textContent = `Search ${archive.length} original records and ${summaries.length} later evaluations. Select an ID for details.`;
const top7 = best("ins2_1e7"), top8 = best("ins2_1e8"), topB = best("ijbb_1e5");
const firstError = 100 - milestones[0].ins2_1e7, lastError = 100 - top7.ins2_1e7;
const recordLink = r => `<button class="record" data-id="${escapeHTML(r.id)}">${escapeHTML(r.id)}</button>`;
const label = r => r.title || "Evaluation summary";
const verdict = r => (r.verdict || "summary").replaceAll("_", " ");
const percent = (x, digits = 4) => x == null ? "—" : fmt(x, digits) + "%";
$("date").textContent = formatDate(as_of);
$("date").dateTime = as_of;
$("lead").innerHTML = `At a false accept rate of 10⁻⁷, the original ViT‑B missed <strong>${percent(firstError, 2)}</strong> of genuine pairs on INS2. With ${top7.id}, that fell to <strong class="teal">${percent(lastError, 2)}</strong>.`;
$("takeaways").innerHTML = `
  <h3>Where the leaders differ</h3>
  <p>${recordLink(top7)} reached <strong>${percent(top7.ins2_1e7)}</strong> on INS2 at FAR 10⁻⁷. ${recordLink(topB)} led IJB‑B at FAR 10⁻⁵ with <strong>${percent(topB.ijbb_1e5)}</strong>.</p>
  <p>Compared with ${topB.id}, ${top7.id} gained ${fmt(top7.ins2_1e7 - topB.ins2_1e7)} percentage points on INS2 and lost ${fmt(topB.ijbb_1e5 - top7.ijbb_1e5)} on IJB‑B.</p>
  <p>At the stricter INS2 threshold of FAR 10⁻⁸, ${recordLink(top8)} edged out ${top7.id} by ${fmt(top8.ins2_1e8 - top7.ins2_1e8)} points.</p>`;
$("recentCount").textContent = recent.length;

function showRecord(r) {
  const group = r.campaign ? `${r.campaign} · ${escapeHTML(verdict(r))}` : "Evaluation summary";
  const context = r.campaign ? `<h3>${escapeHTML(r.title)}</h3><p>${escapeHTML(r.summary)}</p>` : "";
  const metrics = Object.entries(fields).map(([k, name]) =>
    `<div><dt>${name}</dt><dd>${percent(r[k])}</dd></div>`).join("");
  openDialog(r.id, `<p class="muted">${formatDate(r.date)} · ${group}</p>${context}
    <dl>${metrics}</dl><p class="muted">Verification rates use the indicated FAR. Rank-1 and Rank-5 are INS2 identification rates.</p>
    ${r.note ? `<p>${escapeHTML(r.note)}</p>` : ""}
    ${byId.has(r.parent) ? "<p>Reference experiment " + recordLink(byId.get(r.parent)) + "</p>" : ""}`);
}
document.addEventListener("click", e => {
  const button = e.target.closest("[data-id]");
  if (button && byId.has(button.dataset.id)) {
    hideTip();
    showRecord(byId.get(button.dataset.id));
  }
});

function hideTip() { $("tip").hidden = true; }
function showTip(target) {
  const r = byId.get(target.dataset.id), tip = $("tip");
  const rect = target.getBoundingClientRect();
  tip.innerHTML = `<strong>${escapeHTML(r.id)}</strong> · ${formatDate(r.date)}
    <div>INS2 TAR 10⁻⁷ <b>${percent(r.ins2_1e7)}</b></div>
    <div>IJB‑B TAR 10⁻⁵ <b>${percent(r.ijbb_1e5)}</b></div>
    ${view === "error" && target.closest("#curve") ? `<div>INS2 error <b>${percent(100-r.ins2_1e7)}</b></div><div>IJB‑B error <b>${percent(r.ijbb_1e5 == null ? null : 100-r.ijbb_1e5)}</b></div>` : ""}`;
  tip.hidden = false;
  const x = Math.max(8, Math.min(innerWidth-tip.offsetWidth-8, rect.x + rect.width/2 - tip.offsetWidth/2));
  tip.style.left = x + "px";
  const y = rect.bottom + 8 + tip.offsetHeight < innerHeight ? rect.bottom + 8 : rect.top - tip.offsetHeight - 8;
  tip.style.top = Math.max(8, y) + "px";
}
function bindPoints(root) {
  root.querySelectorAll("[data-id]").forEach(node => {
    node.onpointerenter = e => { if (e.pointerType !== "touch") showTip(node); };
    node.onpointerleave = hideTip;
    node.onfocus = () => { if (node.matches(":focus-visible")) showTip(node); };
    node.onblur = hideTip;
    node.onkeydown = e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showRecord(byId.get(node.dataset.id)); hideTip(); }
      if (e.key === "Escape") hideTip();
    };
  });
}
window.addEventListener("scroll", hideTip, {passive: true});

const text = (x, y, value, cls="", anchor="middle") =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${value}</text>`;
const line = (x1, y1, x2, y2, cls="grid") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const point = r => `role="button" tabindex="0" data-id="${r.id}" aria-label="${r.id}, INS2 ${percent(r.ins2_1e7)}, IJB‑B ${percent(r.ijbb_1e5)}"`;
let view = "error";
function drawCurve() {
  const w = $("curve").clientWidth, small = w < 640, h = small ? 262 : 304;
  const x0 = small ? 37 : 51, x1 = w - (small ? 58 : 83), t = 22, bot = h-36;
  const rows = small ? milestones.filter((_, i) => [0,1,2,4,7,8,11].includes(i)) : milestones;
  const step = (x1-x0)/(rows.length-1), x = i => x0 + i*step;
  const error = view === "error", ticks = error ? [2,3,5,10,20,30] : [70,75,80,85,90,95,100];
  const frac = n => error ? Math.log(n / 2) / Math.log(15) : (n-70)/30;
  const y = n => bot - (bot-t)*frac(n);
  const value = n => error ? (100-n) : n;
  let svg = `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="Verification milestones">
    <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="var(--teal)" stop-opacity=".11"/><stop offset="1" stop-color="var(--teal)" stop-opacity=".014"/></linearGradient></defs>`;
  for (const tick of ticks) svg += line(x0, y(tick), x1, y(tick)) + text(x0-10,y(tick)+4,tick+"%","tick","end");
  for (const [key, color] of [["ins2_1e7","teal"],["ijbb_1e5","orange"]]) {
    const pts = rows.map((r,i) => r[key] == null ? null : [x(i),y(value(r[key]))]);
    if (key === "ins2_1e7") svg += `<polygon points="${x0},${bot} ${pts.join(" ")} ${x1},${bot}" fill="url(#wash)"/>`;
    let prev;
    pts.forEach((p,i) => {
      if (!p) return;
      if (prev != null) svg += line(...pts[prev],...p,`series ${color} ${prev+1 < i ? "missing" : ""}`);
      prev = i;
    });
    pts.forEach(p => { if(p) svg += `<circle cx="${p[0]}" cy="${p[1]}" r="${small?3.7:4.6}" class="dot ${color}"/>`; });
    svg += text(x1+10,pts.at(-1)[1]+4,percent(value(rows.at(-1)[key]),2),`end-label ${color}`,"start");
  }
  rows.forEach((r,i) => {
    const show = step > 39 || i%2 === 0;
    svg += `<g class="hot" ${point(r)}>
      <rect x="${x(i)-step*.46}" y="7" width="${step*.92}" height="${bot+22}" fill="transparent"/>
      ${line(x(i), t, x(i), bot, "guide")}
      ${show ? text(x(i),bot+25,r.id,"x-label") : ""}</g>`;
  });
  $("curve").innerHTML = svg + "</svg>";
  $("scale").textContent = (error ? "False non-match rate · Log scale · Lower is better" : "True accept rate · Linear scale · Higher is better") + "  ·  Dashed line spans a missing result.";
  bindPoints($("curve"));
}
document.querySelectorAll("[data-view]").forEach(btn => btn.onclick = () => {
  view = btn.dataset.view;
  document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", b === btn));
  drawCurve();
});

function drawScatter() {
  const w = $("scatter").clientWidth, small = w < 430, h = small ? 274 : 295;
  const x0 = 47, x1 = w-18, t = 36, bot = h-51;
  const x = n => x0 + (x1-x0)*(n-97.48)/.44;
  const y = n => bot - (bot-t)*(n-93.25)/.70;
  let svg = `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="Recent INS2 and IJB‑B true accept rates">` +
            text(x0,14,"IJB‑B · FAR 10⁻⁵ (%)","axis","start");
  for (const tick of [93.3,93.5,93.7,93.9]) svg += line(x0,y(tick),x1,y(tick)) + text(x0-9,y(tick)+4,tick,"tick","end");
  for (const tick of [97.5,97.6,97.7,97.8,97.9]) svg += line(x(tick),t,x(tick),bot) + text(x(tick),bot+19,tick,"tick");
  svg += text((x0+x1)/2,h-3,"INS2 · FAR 10⁻⁷ (%)","axis");
  const pos = {Z25:[0,-13], Z30:[-12,9], Z25L:[-11,-6], Z29:[0,20], Z22:[-10,12], Z23C:[12,2],
    Z21:[-9,18], Z23:[9,5], Z24:[0,-11], Z27:[0,-11], Z28:[11,5]};
  for (const r of recent) {
    const px=x(r.ins2_1e7), py=y(r.ijbb_1e5);
    const [dx,dy] = pos[r.id] || [9,-8];
    const cls = r === top7 ? "teal" : r === topB ? "orange" : "neutral";
    svg += `<g ${point(r)} class="scatter-point ${cls}" transform="translate(${px},${py})">
      <circle r="10" fill="transparent" class="halo"/>
      <circle r="${cls==="neutral"?4.2:5.8}" fill="currentColor" stroke="var(--bg)" stroke-width="1.5"/>
      ${text(dx,dy,r.id,"point-label",dx<0?"end":dx>0?"start":"middle")}</g>`;
  }
  $("scatter").innerHTML = svg + "</svg>";
  bindPoints($("scatter"));
}
const observer = new ResizeObserver(() => { hideTip(); drawCurve(); drawScatter(); });
observer.observe($("main"));
drawCurve();
drawScatter();

function sortRows(rows, key, desc) {
  return [...rows].sort((a,b) => {
    if (a[key] == null || b[key] == null) return Number(a[key] == null) - Number(b[key] == null);
    const cmp = typeof a[key] === "string" ? a[key].localeCompare(b[key], "en", {numeric:true}) : a[key]-b[key];
    return (desc ? -cmp : cmp) || a.id.localeCompare(b.id);
  });
}
const columns = {id:"ID", ...fields};
function table(rows, headings, state, body) {
  const head = Object.entries(headings).map(([key, name]) => {
    const on = state?.key === key;
    return state && key !== "title" ? `<th ${on?`aria-sort="${state.desc?"descending":"ascending"}"`:""}><button data-sort="${key}">${name}${on?(state.desc?" ↓":" ↑"):""}</button></th>` : `<th>${name}</th>`;
  }).join("");
  return `<table><thead><tr>${head}</tr></thead><tbody>${rows.map(body).join("")}</tbody></table>`;
}
function scoreTable(rows, state) {
  const keys = Object.keys(fields);
  const highs = Object.fromEntries(keys.map(k => [k, Math.max(...rows.map(r => r[k] ?? -1))]));
  return table(rows, columns, state, r => `<tr><th>${recordLink(r)}</th>${keys.map(k =>
    `<td class="${r[k]===highs[k]?"peak":""}">${fmt(r[k])}</td>`).join("")}</tr>`);
}
$("points").onclick = () => openDialog("Milestone data", `<p>Selected runs in chronological order. TAR and identification rates are in percent.</p><div class="scroll">${scoreTable(milestones)}</div>`);
function bindSort(id, state, render) {
  $(id).onclick = e => {
    const btn=e.target.closest("[data-sort]");
    if (!btn) return;
    const key=btn.dataset.sort;
    state.desc = key === state.key ? !state.desc : key !== "id";
    state.key = key;
    render();
    $(id).querySelector(`[data-sort="${key}"]`).focus({preventScroll:true});
  };
}
const recentSort = {key:"ins2_1e7",desc:true};
function renderRecent() {
  $("recentTable").innerHTML = scoreTable(sortRows(recent, recentSort.key, recentSort.desc),recentSort);
}
renderRecent();
bindSort("recentTable",recentSort,renderRecent);
$("csv").onclick = () => {
  const keys = ["id","date",...Object.keys(fields)];
  const csv = [keys.join(","),...recent.map(r => keys.map(k => r[k]).join(","))].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv + "\r\n"],{type:"text/csv;charset=utf-8"}));
  link.download = "facevitbench-recent-" + as_of + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

const pairs = [
  ["E000","E001","ins2_1e5","LayerScale improved the baseline","Adding a learned scale to each residual branch lifted verification at FAR 10⁻⁵ while keeping the ViT-B backbone."],
  ["E077","E078","ijbb_1e5","A faster classifier recovered IJB‑B accuracy","With the backbone learning rate held at 0.008, a fourfold classifier learning rate raised IJB‑B TAR. INS2 at FAR 10⁻⁶ dipped by 0.0487 points."],
  ["W01_HEAD512","W03_HEAD1024_SVD512","ins2_1e7","A wider training head helped at 512 dimensions","The 1024-dimensional head with a projection fitted on training images beat the paired 512-dimensional head. Both exported 512 values per face."],
  ["W03_HEAD1024_SVD512","W04_HEAD1024_PCA_WHITEN","ins2_1e5","Whitening lost accuracy on the same model","Switching from uncentered SVD to whitened PCA sharply reduced verification. The two evaluations used the same wide-head checkpoint."]
];
$("pairs").innerHTML = pairs.map(([a,b,key,title,summary]) => {
  const r = byId.get(a), s = byId.get(b), delta = s[key]-r[key];
  return `<article class="pair"><div><h3>${title}</h3><p>${summary}</p></div>
    <div class="pair-values"><small>${fields[key]}</small>
      <span>${recordLink(r)} → ${recordLink(s)}</span>
      <span>${percent(r[key],2)} → ${percent(s[key],2)} <b class="${delta>0?"teal":"orange"}">${delta>0?"+":"−"}${fmt(Math.abs(delta),2)} pp</b></span>
    </div></article>`;
}).join("");
$("closedCount").textContent = window.FVB_EXPERIMENTS.closed_axes.length;
$("closedList").innerHTML = window.FVB_EXPERIMENTS.closed_axes.map(item => `
  <article><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.verdict)}</p>
  ${item.evidence_ids.map(id => byId.has(id)?recordLink(byId.get(id)):escapeHTML(id)).join(" · ")}</article>`).join("");
const archiveSort = {key:"date",desc:true};
let page = 0;
const pageSize = 12;
for (const v of [...new Set(records.map(verdict))].sort()) $("verdict").add(new Option(v[0].toUpperCase()+v.slice(1),v));
function renderArchive() {
  const q = $("search").value.trim().toLowerCase();
  const rows = records.filter(r =>
    (!$("campaign").value || (r.campaign || "later") === $("campaign").value) &&
    (!$("verdict").value || verdict(r) === $("verdict").value) &&
    [r.id, label(r), r.summary, r.note].join(" ").toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(rows.length/pageSize));
  page = Math.max(0,Math.min(pages-1,page));
  $("count").textContent = rows.length + " of " + records.length + " records";
  $("prev").disabled = page === 0;
  $("next").disabled = page + 1 === pages;
  $("page").textContent = (page+1) + " / " + pages;
  const visible = sortRows(rows,archiveSort.key,archiveSort.desc).slice(page*pageSize,(page+1)*pageSize);
  $("archiveTable").innerHTML = rows.length ? table(visible,
    {id:"Experiment",date:"Date",ins2_1e7:"INS2 10⁻⁷",ins2_1e8:"INS2 10⁻⁸",ijbb_1e5:"IJB‑B 10⁻⁵"}, archiveSort,
    r => `<tr><th class="name">${recordLink(r)}${r.campaign?`<small>${escapeHTML(r.title)}</small>`:""}</th>
      <td>${escapeHTML(r.date)}</td><td>${percent(r.ins2_1e7)}</td><td>${percent(r.ins2_1e8)}</td><td>${percent(r.ijbb_1e5)}</td></tr>`)
    : '<p class="empty">No matching records. <button class="text-link" id="reset">Clear filters</button></p>';
  if ($("reset")) $("reset").onclick = () => { for (const id of ["search","campaign","verdict"]) $(id).value=""; renderArchive(); };
}
function resetPage() { page=0; renderArchive(); }
for (const id of ["search","campaign","verdict"]) $(id).oninput=resetPage;
$("prev").onclick=()=>{page--;renderArchive();};
$("next").onclick=()=>{page++;renderArchive();};
bindSort("archiveTable",archiveSort,resetPage);
renderArchive();
const oldHash = {"#more-charts":"progress", "#laws":"findings", "#top":"main"};
if (["#protocol","#how-it-works","#leaderboard"].includes(location.hash)) location.replace("benchmark.html"+(location.hash==="#leaderboard"?"#leaderboard":"#protocol"));
if (oldHash[location.hash]) $(oldHash[location.hash]).scrollIntoView();
