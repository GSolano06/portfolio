/* ==========================================================================
   Interactive demos. A project block { type: "demo", id: "multiplier" } looks
   up DEMOS.multiplier and calls it with an empty container element.
   To add one: write a function (container) => {...} and register it below.
   ========================================================================== */

/* Tiny DOM helper: h("div", { class: "x" }, child, "text", ...) */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
}

/* --------------------------------------------------------------------------
   Gate-level logic copied from the lab reports. These are the same
   expressions as the schematics, not arithmetic shortcuts.
   -------------------------------------------------------------------------- */
const LOGIC = {
  // Lab 4: P0 = A0B0, P1 = A1B0 xor A0B1, P2 = A1B1(A0B0)', P3 = A1A0B1B0
  multiply(a1, a0, b1, b0) {
    const p0 = a0 & b0;
    const a1b1 = a1 & b1;
    return {
      p0,
      p1: (a1 & b0) ^ (a0 & b1),
      p2: a1b1 & (p0 ^ 1),
      p3: a1b1 & p0
    };
  },
  // Lab 5: rock = 01, paper = 10, scissors = 11, 00 = invalid
  judge(a1, a0, b1, b0) {
    const xa = a1 ^ b0;
    const xb = a0 ^ b1;
    return {
      wa: xa | (b0 & (xb ^ 1)),
      wb: xb | (b1 & (xa ^ 1)),
      e: ((a1 ^ 1) & (a0 ^ 1)) | ((b1 ^ 1) & (b0 ^ 1))
    };
  }
};

/* Self-checks run once on load. A failure logs to the console so a typo in
   the equations above cannot silently ship. */
(function selfCheck() {
  const choice = { "01": "R", "10": "P", "11": "S" };
  const beats = new Set(["PR", "SP", "RS"]);
  for (let n = 0; n < 16; n++) {
    const [a1, a0, b1, b0] = [(n >> 3) & 1, (n >> 2) & 1, (n >> 1) & 1, n & 1];
    const A = a1 * 2 + a0, B = b1 * 2 + b0;
    const m = LOGIC.multiply(a1, a0, b1, b0);
    console.assert(m.p3 * 8 + m.p2 * 4 + m.p1 * 2 + m.p0 === A * B, "multiplier mismatch", A, B);
    const j = LOGIC.judge(a1, a0, b1, b0);
    const ca = choice["" + a1 + a0], cb = choice["" + b1 + b0];
    if (!ca || !cb) { console.assert(j.e === 1, "E should be 1 for invalid input", A, B); continue; }
    const want = ca === cb ? [1, 1] : beats.has(ca + cb) ? [1, 0] : [0, 1];
    console.assert(j.e === 0 && j.wa === want[0] && j.wb === want[1], "judge mismatch", ca, cb);
  }
})();

/* --------------------------------------------------------------------------
   Shared pieces
   -------------------------------------------------------------------------- */
function makeLed(name) {
  const led = h("span", { class: "led", role: "img", "aria-label": name + " off" });
  const cell = h("div", { class: "led-cell" }, led, h("span", { class: "sig" }, name));
  return { cell, set(on) { led.classList.toggle("on", !!on); led.setAttribute("aria-label", name + (on ? " on" : " off")); } };
}

/* --------------------------------------------------------------------------
   Demo: two-bit multiplier
   -------------------------------------------------------------------------- */
function multiplierDemo(root) {
  const names = ["A1", "A0", "B1", "B0"];
  const state = [1, 1, 1, 1];            // starts at 3 × 3 = 9
  const leds = { p3: makeLed("P3"), p2: makeLed("P2"), p1: makeLed("P1"), p0: makeLed("P0") };
  const readout = h("p", { class: "readout", "aria-live": "polite" });
  const buttons = names.map((name, i) => {
    const btn = h("button", {
      type: "button", class: "sw", role: "switch", "aria-checked": "true", "aria-label": "Switch " + name,
      onclick() { state[i] ^= 1; update(); }
    }, h("span", { class: "knob" }));
    return btn;
  });

  function update() {
    buttons.forEach((b, i) => b.setAttribute("aria-checked", state[i] ? "true" : "false"));
    const [a1, a0, b1, b0] = state;
    const p = LOGIC.multiply(a1, a0, b1, b0);
    const A = a1 * 2 + a0, B = b1 * 2 + b0, P = p.p3 * 8 + p.p2 * 4 + p.p1 * 2 + p.p0;
    leds.p3.set(p.p3); leds.p2.set(p.p2); leds.p1.set(p.p1); leds.p0.set(p.p0);
    readout.textContent = `${A} × ${B} = ${P}   (${"" + p.p3 + p.p2 + p.p1 + p.p0})`;
  }

  const cell = (name, i) => h("div", { class: "sw-cell" }, buttons[i], h("span", { class: "sig" }, name));

  root.append(
    h("section", { class: "bench", "aria-label": "Interactive two-bit multiplier" },
      h("div", { class: "bench-board" },
        h("div", { class: "bench-inputs" },
          h("div", { class: "dip", role: "group", "aria-label": "Input switches" },
            cell("A1", 0), cell("A0", 1), h("span", { class: "dip-gap", "aria-hidden": "true" }), cell("B1", 2), cell("B0", 3)),
          readout),
        h("div", { class: "bench-outputs", role: "group", "aria-label": "Product LEDs" },
          leds.p3.cell, leds.p2.cell, leds.p1.cell, leds.p0.cell)),
      h("pre", { class: "bench-eq" },
        "P0 = A0·B0\nP1 = A1·B0 ⊕ A0·B1\nP2 = A1·B1·(A0·B0)'\nP3 = A1·A0·B1·B0"),
      h("p", { class: "bench-note" }, "Flip the switches. The LEDs are computed from the gate equations in my Lab 4 design, not from a multiply operator.")));
  update();
}

/* --------------------------------------------------------------------------
   Demo: rock-paper-scissors judge
   -------------------------------------------------------------------------- */
function rpsDemo(root) {
  const options = [
    { label: "None", bits: [0, 0] },
    { label: "Rock", bits: [0, 1] },
    { label: "Paper", bits: [1, 0] },
    { label: "Scissors", bits: [1, 1] }
  ];
  const sel = { A: 1, B: 3 };            // starts at rock vs scissors
  const leds = { wa: makeLed("WA"), wb: makeLed("WB"), e: makeLed("E") };
  const verdict = h("p", { class: "readout", "aria-live": "polite" });

  function group(player) {
    const name = "rps-" + player + "-" + Math.random().toString(36).slice(2, 7);
    return h("fieldset", { class: "choice" },
      h("legend", null, "Player " + player),
      h("div", { class: "choice-row" }, options.map((o, i) => {
        const id = name + "-" + i;
        return h("span", { class: "choice-opt" },
          h("input", { type: "radio", name, id, checked: sel[player] === i, onchange() { sel[player] = i; update(); } }),
          h("label", { for: id }, o.label, h("span", { class: "bits" }, o.bits.join(""))));
      })));
  }

  function update() {
    const [a1, a0] = options[sel.A].bits, [b1, b0] = options[sel.B].bits;
    const r = LOGIC.judge(a1, a0, b1, b0);
    leds.wa.set(r.wa); leds.wb.set(r.wb); leds.e.set(r.e);
    verdict.textContent = r.e ? "Invalid input: E is on, and WA and WB don't matter"
      : r.wa && r.wb ? "Tie: both winner LEDs on"
      : r.wa ? "Player A wins" : "Player B wins";
  }

  root.append(
    h("section", { class: "bench", "aria-label": "Interactive rock-paper-scissors judge" },
      h("div", { class: "bench-board bench-board-wide" },
        h("div", { class: "bench-inputs" }, group("A"), group("B"), verdict),
        h("div", { class: "bench-outputs", role: "group", "aria-label": "Output LEDs" }, leds.wa.cell, leds.wb.cell, leds.e.cell)),
      h("pre", { class: "bench-eq" },
        "WA = A1 ⊕ B0 + B0·(A0 ⊕ B1)'\nWB = A0 ⊕ B1 + B1·(A1 ⊕ B0)'\nE  = A1'·A0' + B1'·B0'"),
      h("p", { class: "bench-note" }, "Pick a choice for each player. The LEDs come from the simplified equations in my Lab 5 design, checked against the game rules when the page loads.")));
  update();
}

const DEMOS = { multiplier: multiplierDemo, rps: rpsDemo };
