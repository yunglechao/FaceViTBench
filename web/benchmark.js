"use strict";
const tracks = window.FVB_BENCHMARK.tracks;
const repo = "https://github.com/yunglechao/FaceViTBench/blob/main/";
const rules = {
  strict: {
    name: "Strict", gpus: 8, data: "WebFace12M-5kp only", training: "One run of up to 10 epochs for the final model. No distillation.",
    inference: "Single view, up to 25.7 GFLOPs and 160M parameters."
  },
  open: {
    name: "Open", gpus: 16, data: "Audited public training sets", training: "Multiple stages allowed. Train all teachers within budget.",
    inference: "Single view. Report FLOPs and parameters without a size cap."
  }
};
function render(track) {
  const entries=tracks[track], r=rules[track];
  document.querySelectorAll("[data-track]").forEach(btn => btn.setAttribute("aria-pressed",btn.dataset.track===track));
  $("task").href = repo + "tasks/" + track + "/instruction/main.md";
  $("budget").innerHTML = `<div class="allocation">
      <div class="hour-number">${24*r.gpus}</div>
      <div class="hour-detail"><strong>H100 GPU-hours</strong><span>${r.gpus} × H100 GPUs for 24 hours</span></div>
    </div><dl class="rules">
      <div><dt>Data</dt><dd>${r.data}</dd></div>
      <div><dt>Training</dt><dd>${r.training}</dd></div>
      <div><dt>Inference</dt><dd>${r.inference}</dd></div>
    </dl>`;
  $("boardTitle").textContent = r.name + " leaderboard";
  $("board").innerHTML = `<div class="scroll"><table><thead><tr>
    <th>Rank</th><th class="name">Agent / Harness</th><th>FVB-Score ↑</th><th>INS2 10⁻⁷</th><th>INS2 10⁻⁸</th><th>Public</th><th>GPU-h used</th></tr></thead>
    <tbody>${entries.map((row,i) => `<tr><td>${i+1}</td>
    <th class="name"><button class="record" data-run="${i}">${escapeHTML(row.agent)}</button>
    <small>${escapeHTML(row.harness)}</small></th>
    <td class="peak">${fmt(row.score)}</td><td>${fmt(row.ins7)}%</td><td>${fmt(row.ins8)}%</td>
    <td>${fmt(row.public)}%</td><td>${fmt(row.hours,2)}</td></tr>`).join("")}</tbody></table></div>
    ${entries.length?"":`<div class="empty"><h3>No verified ${r.name} runs yet</h3><a href="#protocol" id="showProtocol">See verification requirements ↓</a></div>`}`;
  if ($("showProtocol")) $("showProtocol").onclick = () => { $("protocol").open = true; };
  $("board").querySelectorAll("[data-run]").forEach(btn=>btn.onclick=()=>{
    const entry=entries[btn.dataset.run];
    const values = [
      ["FVB-Score",fmt(entry.score)],["IJB-B · 10⁻⁵",fmt(entry.ijbb)],["IJB-C · 10⁻⁵",fmt(entry.ijbc)],
      ["GPU-hours",fmt(entry.hours,2)],["Elapsed hours",fmt(entry.wall,2)],["Jobs",entry.jobs],
      ["Inference GFLOPs",fmt(entry.gflops,2)],["Parameters (M)",fmt(entry.params,2)]
    ];
    const links={paper_url:"Paper", trajectory_url:"Trace",code_snapshot_url:"Code"};
    openDialog(entry.agent,`<p>${escapeHTML(entry.harness)} · ${escapeHTML(entry.id)} · ${escapeHTML(entry.date)}</p>
      <dl>${values.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <p class="muted">Verification receipt · SHA-256<br><code>${escapeHTML(entry.receipt)}</code></p>
      ${Object.entries(entry.links).map(([key,url])=>`<a href="${escapeHTML(url)}">${links[key]} ↗</a>`).join(" · ")}`);
  });
}
function loadTrack() { render(new URL(location.href).searchParams.get("track") === "open" ? "open" : "strict"); }
document.querySelectorAll("[data-track]").forEach(btn=>btn.onclick=()=>{
  const url=new URL(location.href);
  if (btn.getAttribute("aria-pressed")==="true") return;
  url.hash="";
  url.searchParams.set("track",btn.dataset.track);
  history.pushState({}, "", url);
  render(btn.dataset.track);
});
window.addEventListener("popstate",loadTrack);
loadTrack();
if (location.hash === "#protocol") $("protocol").open = true;
