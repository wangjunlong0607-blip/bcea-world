// How a bill becomes a law, played by walking: six places in the Capitol, one step at each. What you chose is kept in this browser only.
export const STEPS = ["hopper", "committee", "house", "senate", "conference", "president"];
const el = (t, s, c) => { const e = document.createElement(t); if (s != null) e.textContent = s; if (c) e.className = c; return e; };
/** P: the panel. X: the texts in content.json. store: get and set. go: walks the visitor to a step. again: draws the panel once more. */
export function billPanel(P, id, { X, lang, store, go, again }) {
  const tally = (a, b) => X[lang].tally.replace("{a}", a).replace("{b}", b); let s; try { s = JSON.parse(store.get("bill")) || {}; } catch { s = {}; } const at = STEPS.indexOf(id), t = X[lang], q = t.steps[at], bill = s.bill != null && t.bills[s.bill];
  const save = o => { s = { ...s, ...o }; store.set("bill", JSON.stringify(s)); again(); }, button = (text, f, c = "") => { const b = el("button", text, c); b.type = "button"; b.onclick = f; return b; }, para = (a, c) => { for (const x of [].concat(a)) P.append(el("p", x, c)); };
  const line = el("ol", null, "road"); STEPS.forEach((k, i) => { const li = el("li", t.steps[i].short, i < (s.step || 0) || s.end && i === (s.step || 0) ? "done" : i === (s.step || 0) && !s.end ? "now" : ""); line.append(li); }); P.append(line); if (bill) P.append(el("p", `${t.yours}${bill}`, "bill"));
  const next = i => { const b = button(`${t.next}${t.steps[i].short}`, () => go(STEPS[i]), "solid"); P.append(b); }, restart = () => P.append(button(t.again, () => { s = {}; store.set("bill", "{}"); again(); if (at) go("hopper"); }, "solid"));
  if (s.end) { P.append(el("h3", t.ends[s.end][0])); para(t.ends[s.end][1]); para(t.count, "note"); return restart(); }
  para(q.body); const step = s.step || 0;
  if (at < step) { para(`${t.did}${s.did?.[at] || ""}`, "note"); return next(step); }
  if (at > step) { para(`${t.first}${t.steps[step].short}`, "note"); return next(step); }
  const choose = (list, f) => { const l = el("div", null, "list"); list.forEach((x, i) => l.append(button(x, () => f(i, x)))); P.append(el("h3", q.ask), l); }, go1 = (i, x, o = {}) => save({ step: step + 1, did: [...(s.did || []), x], ...o });
  if (id === "hopper") choose(t.bills, (i, x) => save({ bill: i, step: 1, did: [x] }));
  else if (id === "committee") choose(q.options, (i, x) => i === 2 ? save({ end: "shelved" }) : go1(i, x, { soft: i === 0 }));
  else if (id === "house") { const yes = s.soft ? 247 : 221; choose(q.options, (i, x) => go1(i, tally(yes, 435 - yes - 6))); }
  else if (id === "senate") { const yes = s.soft || s.trim ? 63 : 54; para(t.senate.replace("{n}", yes), "tallyline"); choose(yes >= 60 ? q.options.slice(0, 1) : q.options.slice(1), (i, x) => yes >= 60 ? go1(i, tally(yes, 100 - yes)) : i === 0 ? save({ trim: true }) : save({ end: "stuck" })); }
  else if (id === "conference") choose(q.options, (i, x) => go1(i, x));
  else choose(q.options, i => save({ end: ["signed", "vetoed", "tendays"][i] }));
}
