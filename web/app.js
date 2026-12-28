"use strict";
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[ch]);
const fmt = (n, digits = 4) => n == null ? "—" : n.toFixed(digits);
const formatDate = value => new Date(value + "T00:00Z").toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC"
});

function openDialog(title, html) {
  $("detailBody").innerHTML = '<h2 id="detailTitle">' + escapeHTML(title) + "</h2>" + html;
  $("detail").showModal();
  $("detail").scrollTop = 0;
}
$("detail").addEventListener("click", e => {
  if (e.target !== $("detail")) return;
  const {left,top,right,bottom} = e.target.getBoundingClientRect();
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) e.target.close();
});
$("theme").onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("fvb-theme", root.dataset.theme); } catch {}
};
