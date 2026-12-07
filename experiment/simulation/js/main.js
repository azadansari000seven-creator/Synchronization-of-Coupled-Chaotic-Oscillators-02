/* ==========================================================================
   Virtual Labs (IITK Format) — Synchronization of Coupled Chaotic Oscillators
   RK4 Integrator + Interactive SVG Apparatus + 4 Live Plots + Observation Table
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Models & Procedure Configurations
  // --------------------------------------------------------------------------
  const MODELS = {
    lorenz: {
      name: "Lorenz",
      svgLabel: "Lorenz System (σ=10, ρ=28, β=8/3)",
      dt: 0.005,
      substepsAt1x: 6,
      kMax: 20,
      kStep: 0.1,
      kCriticalBi: 4.3,
      kCriticalUni: 8.5,
      defaultSyncKBi: 8.5,
      defaultSyncKUni: 12.5,
      init1: [-6.5, -5.0, 25.0],
      center: [0, 0, 25],
      scale3d: [1 / 25, 1 / 28, 1 / 25],
      rangeX: [-24, 24],
      rangeY: [-28, 28],
      pecoraDrive: "x",
      syncErrThresh: 0.3,
      quasiErrThresh: 3.0,
      maxErrPlot: 32,
      meterMax: 30,
      perturbMag: [8, -8, 5]
    },
    rossler: {
      name: "Rössler",
      svgLabel: "Rössler System (a=0.2, b=0.2, c=5.7)",
      dt: 0.02,
      substepsAt1x: 5,
      kMax: 1.5,
      kStep: 0.01,
      kCriticalBi: 0.12,
      kCriticalUni: 0.24,
      defaultSyncKBi: 0.45,
      defaultSyncKUni: 0.65,
      init1: [-4.0, 3.0, 0.2],
      center: [0, 0, 4],
      scale3d: [1 / 13, 1 / 13, 1 / 13],
      rangeX: [-13, 13],
      rangeY: [-13, 13],
      pecoraDrive: "y",
      syncErrThresh: 0.15,
      quasiErrThresh: 2.0,
      maxErrPlot: 20,
      meterMax: 20,
      perturbMag: [4, -4, 1.5]
    },
    chua: {
      name: "Chua's Circuit",
      svgLabel: "Chua Double-Scroll (α=15.6, β=28)",
      dt: 0.005,
      substepsAt1x: 6,
      kMax: 12,
      kStep: 0.1,
      kCriticalBi: 3.0,
      kCriticalUni: 6.0,
      defaultSyncKBi: 6.5,
      defaultSyncKUni: 9.0,
      init1: [0.7, 0.0, 0.0],
      center: [0, 0, 0],
      scale3d: [1 / 2.5, 1 / 0.58, 1 / 3.5],
      rangeX: [-2.6, 2.6],
      rangeY: [-0.62, 0.62],
      pecoraDrive: "x",
      syncErrThresh: 0.05,
      quasiErrThresh: 0.5,
      maxErrPlot: 4.5,
      meterMax: 5,
      perturbMag: [1.1, -0.25, 1.2]
    }
  };

  const PROCEDURES = {
    lorenz_bi: {
      label: "Coupled Lorenz (Bidirectional)",
      modelKey: "lorenz",
      topology: "bidirectional",
      banner: "To study bidirectional synchronization of coupled Lorenz chaotic oscillators.",
      dirText: "Bidirectional Diffusive Coupling: 1 ⇄ 2"
    },
    lorenz_uni: {
      label: "Coupled Lorenz (Unidirectional)",
      modelKey: "lorenz",
      topology: "unidirectional",
      banner: "To study master–slave (unidirectional) synchronization of Lorenz oscillators.",
      dirText: "Unidirectional Master → Slave Coupling: 1 → 2"
    },
    lorenz_pecora: {
      label: "Lorenz Pecora–Carroll (x₁ Drive)",
      modelKey: "lorenz",
      topology: "pecora",
      banner: "To verify Pecora–Carroll drive–response chaotic synchronization.",
      dirText: "Pecora–Carroll Drive Replacement: x₁(t) → (y₂, z₂)"
    },
    rossler_bi: {
      label: "Coupled Rössler (Bidirectional)",
      modelKey: "rossler",
      topology: "bidirectional",
      banner: "To study synchronization & intermittency in coupled Rössler oscillators.",
      dirText: "Bidirectional Diffusive Coupling: 1 ⇄ 2"
    },
    chua_bi: {
      label: "Coupled Chua's Circuit",
      modelKey: "chua",
      topology: "bidirectional",
      banner: "To study synchronization of two resistively coupled Chua's circuits.",
      dirText: "Resistive Diffusive Coupling: 1 ⇄ 2"
    }
  };

  // --------------------------------------------------------------------------
  // 2. Simulation State
  // --------------------------------------------------------------------------
  const sim = {
    procKey: "lorenz_bi",
    modelKey: "lorenz",
    topology: "bidirectional",
    k: 0,
    savedK: 8.5,
    mismatchPct: 0,
    delta0: 0.5,
    speed: 1.0,
    trailLen: 700,
    running: true,
    logScaleError: false,
    projection: "3d",
    yaw: 0.65,
    pitch: 0.35,
    time: 0,
    state: [0, 0, 0, 0, 0, 0],
    trail1: [],
    trail2: [],
    manifoldPts: [],
    timeHist: [],
    maxTimeHist: 340,
    maxManifoldPts: 850,
    sweepResults: null,
    obsCount: 0
  };

  // --------------------------------------------------------------------------
  // 3. DOM References
  // --------------------------------------------------------------------------
  const el = {
    menuToggleBtn: document.getElementById("menuToggleBtn"),
    navMenu: document.getElementById("navMenu"),
    navItemBtns: document.querySelectorAll(".nav-item-btn"),
    logoHomeLink: document.getElementById("logoHomeLink"),
    sections: {
      aim: document.getElementById("sec-aim"),
      theory: document.getElementById("sec-theory"),
      pretest: document.getElementById("sec-pretest"),
      procedure: document.getElementById("sec-procedure"),
      simulation: document.getElementById("sec-simulation"),
      posttest: document.getElementById("sec-posttest"),
      references: document.getElementById("sec-references")
    },

    openProcedureBtn: document.getElementById("openProcedureBtn"),
    closeProcedureBtn: document.getElementById("closeProcedureBtn"),
    sidePanel: document.getElementById("sidePanel"),
    bannerTitle: document.getElementById("bannerTitle"),

    procedureSelect: document.getElementById("procedureSelect"),
    statusBadge: document.getElementById("statusBadge"),

    // SVG Schematic Elements
    svgModel1Label: document.getElementById("svgModel1Label"),
    svgModel2Label: document.getElementById("svgModel2Label"),
    svgState1: document.getElementById("svgState1"),
    svgState1z: document.getElementById("svgState1z"),
    svgState2: document.getElementById("svgState2"),
    svgState2z: document.getElementById("svgState2z"),
    svgDirText: document.getElementById("svgDirText"),
    svgCouplingSwitch: document.getElementById("svgCouplingSwitch"),
    svgSwitchText: document.getElementById("svgSwitchText"),
    svgSwitchBlade: document.getElementById("svgSwitchBlade"),
    svgKReadout: document.getElementById("svgKReadout"),
    svgMeterNeedle: document.getElementById("svgMeterNeedle"),
    svgMeterLabel: document.getElementById("svgMeterLabel"),

    // Canvases & Plot Controls
    phaseCanvas: document.getElementById("phaseCanvas"),
    manifoldCanvas: document.getElementById("manifoldCanvas"),
    timeCanvas: document.getElementById("timeCanvas"),
    errorCanvas: document.getElementById("errorCanvas"),
    projSelect: document.getElementById("projSelect"),
    phaseSub: document.getElementById("phaseSub"),
    manifoldSub: document.getElementById("manifoldSub"),
    clearManifoldBtn: document.getElementById("clearManifoldBtn"),
    logToggleBtn: document.getElementById("logToggleBtn"),

    // Bottom Controls
    playPauseBtn: document.getElementById("playPauseBtn"),
    resetBtn: document.getElementById("resetBtn"),
    perturbBtn: document.getElementById("perturbBtn"),
    recordBtn: document.getElementById("recordBtn"),
    toggleSweepBtn: document.getElementById("toggleSweepBtn"),

    couplingControlWrap: document.getElementById("couplingControlWrap"),
    couplingSlider: document.getElementById("couplingSlider"),
    couplingValue: document.getElementById("couplingValue"),
    kcHint: document.getElementById("kcHint"),
    mismatchSlider: document.getElementById("mismatchSlider"),
    mismatchValue: document.getElementById("mismatchValue"),
    delta0Slider: document.getElementById("delta0Slider"),
    delta0Value: document.getElementById("delta0Value"),
    speedSlider: document.getElementById("speedSlider"),
    speedValue: document.getElementById("speedValue"),

    // Sweep & Table
    sweepPanel: document.getElementById("sweepPanel"),
    closeSweepBtn: document.getElementById("closeSweepBtn"),
    sweepMeta: document.getElementById("sweepMeta"),
    sweepCanvas: document.getElementById("sweepCanvas"),
    obsTableBody: document.getElementById("obsTableBody"),
    clearTableBtn: document.getElementById("clearTableBtn"),

    // Modals & Quizzes
    rateBtn: document.getElementById("rateBtn"),
    bugBtn: document.getElementById("bugBtn"),
    infoModal: document.getElementById("infoModal"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    closeModalBtn: document.getElementById("closeModalBtn"),

    pretestContainer: document.getElementById("pretestContainer"),
    submitPretestBtn: document.getElementById("submitPretestBtn"),
    pretestScore: document.getElementById("pretestScore"),
    posttestContainer: document.getElementById("posttestContainer"),
    submitPosttestBtn: document.getElementById("submitPosttestBtn"),
    posttestScore: document.getElementById("posttestScore"),
    gotoSimBtns: document.querySelectorAll(".goto-sim-btn")
  };

  // --------------------------------------------------------------------------
  // 4. Coupled ODE System & RK4 Solver
  // --------------------------------------------------------------------------
  function chuaDiode(x) {
    const m0 = -1.143;
    const m1 = -0.714;
    return m1 * x + 0.5 * (m0 - m1) * (Math.abs(x + 1) - Math.abs(x - 1));
  }

  function computeDerivatives(s, modelKey, topology, k, mismatchFrac) {
    const x1 = s[0], y1 = s[1], z1 = s[2];
    const x2 = s[3], y2 = s[4], z2 = s[5];
    const isBi = topology === "bidirectional";
    const isPecora = topology === "pecora";

    if (modelKey === "lorenz") {
      const sigma = 10.0;
      const rho1 = 28.0;
      const rho2 = 28.0 * (1.0 + mismatchFrac);
      const beta = 8.0 / 3.0;

      const c1 = isBi ? k * (x2 - x1) : 0.0;
      const dx1 = sigma * (y1 - x1) + c1;
      const dy1 = x1 * (rho1 - z1) - y1;
      const dz1 = x1 * y1 - beta * z1;

      if (isPecora) {
        return [dx1, dy1, dz1, dx1, x1 * (rho2 - z2) - y2, x1 * y2 - beta * z2];
      }
      return [
        dx1, dy1, dz1,
        sigma * (y2 - x2) + k * (x1 - x2),
        x2 * (rho2 - z2) - y2,
        x2 * y2 - beta * z2
      ];
    }

    if (modelKey === "rossler") {
      const a = 0.2, b = 0.2, c = 5.7;
      const w2 = 1.0 + mismatchFrac;
      const c1 = isBi ? k * (x2 - x1) : 0.0;
      const dx1 = -y1 - z1 + c1;
      const dy1 = x1 + a * y1;
      const dz1 = b + z1 * (x1 - c);

      if (isPecora) {
        return [dx1, dy1, dz1, -y1 * w2 - z2, dy1, b + z2 * (x2 - c)];
      }
      return [
        dx1, dy1, dz1,
        -w2 * y2 - z2 + k * (x1 - x2),
        w2 * x2 + a * y2,
        b + z2 * (x2 - c)
      ];
    }

    // Chua's Circuit
    const alpha1 = 15.6;
    const alpha2 = 15.6 * (1.0 + mismatchFrac);
    const beta = 28.0;
    const c1 = isBi ? k * (x2 - x1) : 0.0;
    const dx1 = alpha1 * (y1 - x1 - chuaDiode(x1)) + c1;
    const dy1 = x1 - y1 + z1;
    const dz1 = -beta * y1;

    if (isPecora) {
      return [dx1, dy1, dz1, dx1, x1 - y2 + z2, -beta * y2];
    }
    return [
      dx1, dy1, dz1,
      alpha2 * (y2 - x2 - chuaDiode(x2)) + k * (x1 - x2),
      x2 - y2 + z2,
      -beta * y2
    ];
  }

  function rk4Step(s, dt, modelKey, topology, k, mismatchFrac) {
    const k1 = computeDerivatives(s, modelKey, topology, k, mismatchFrac);
    const s2 = new Array(6);
    for (let i = 0; i < 6; i++) s2[i] = s[i] + 0.5 * dt * k1[i];
    const k2 = computeDerivatives(s2, modelKey, topology, k, mismatchFrac);

    const s3 = new Array(6);
    for (let i = 0; i < 6; i++) s3[i] = s[i] + 0.5 * dt * k2[i];
    const k3 = computeDerivatives(s3, modelKey, topology, k, mismatchFrac);

    const s4 = new Array(6);
    for (let i = 0; i < 6; i++) s4[i] = s[i] + dt * k3[i];
    const k4 = computeDerivatives(s4, modelKey, topology, k, mismatchFrac);

    const next = new Array(6);
    for (let i = 0; i < 6; i++) {
      next[i] = s[i] + (dt / 6.0) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    }
    if (topology === "pecora") {
      if (MODELS[modelKey].pecoraDrive === "x") next[3] = next[0];
      else next[4] = next[1];
    }
    return next;
  }

  // --------------------------------------------------------------------------
  // 5. Simulation Management & Schematic Updates
  // --------------------------------------------------------------------------
  function getManifoldAxisInfo() {
    const m = MODELS[sim.modelKey];
    if (sim.topology === "pecora" && m.pecoraDrive === "x") {
      return { idx1: 1, idx2: 4, label: "y", range: m.rangeY };
    }
    return { idx1: 0, idx2: 3, label: "x", range: m.rangeX };
  }

  function computeError(s) {
    const dx = s[0] - s[3];
    const dy = s[1] - s[4];
    const dz = s[2] - s[5];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  function computePearsonR(hist) {
    const n = hist.length;
    if (n < 12) return 0;
    let sum1 = 0, sum2 = 0;
    for (let i = 0; i < n; i++) {
      sum1 += hist[i].x1;
      sum2 += hist[i].x2;
    }
    const m1 = sum1 / n;
    const m2 = sum2 / n;
    let num = 0, d1 = 0, d2 = 0;
    for (let i = 0; i < n; i++) {
      const a = hist[i].x1 - m1;
      const b = hist[i].x2 - m2;
      num += a * b;
      d1 += a * a;
      d2 += b * b;
    }
    const den = Math.sqrt(d1 * d2);
    return den > 1e-12 ? num / den : 0;
  }

  function getSyncStatus() {
    const m = MODELS[sim.modelKey];
    const err = computeError(sim.state);
    const corr = computePearsonR(sim.timeHist);

    if (err <= m.syncErrThresh && sim.time > 0.3) {
      return { state: "sync", label: "COMPLETE SYNC", err, corr };
    }
    if (sim.mismatchPct > 0 && err <= m.quasiErrThresh && corr > 0.9) {
      return { state: "quasi", label: "QUASI-SYNCHRONIZED", err, corr };
    }
    if (err <= m.quasiErrThresh && corr > 0.65) {
      return { state: "transition", label: "TRANSITION / PARTIAL", err, corr };
    }
    return { state: "desync", label: "DESYNCHRONIZED", err, corr };
  }

  function updateSchematicAndStatus() {
    const s = sim.state;
    const m = MODELS[sim.modelKey];
    const status = getSyncStatus();

    el.statusBadge.setAttribute("data-state", status.state);
    el.statusBadge.textContent = status.label;

    // SVG Oscillator boxes
    el.svgState1.textContent = `x₁=${s[0].toFixed(2)}  y₁=${s[1].toFixed(2)}`;
    el.svgState1z.textContent = `z₁=${s[2].toFixed(2)}  (t=${sim.time.toFixed(1)})`;
    el.svgState2.textContent = `x₂=${s[3].toFixed(2)}  y₂=${s[4].toFixed(2)}`;
    el.svgState2z.textContent = `z₂=${s[5].toFixed(2)} | R=${status.corr.toFixed(3)}`;
    el.svgModel2Label.textContent = `Mismatch Δ = ${sim.mismatchPct.toFixed(1)}% | ${sim.topology === "pecora" ? "Pecora Drive" : "Coupled"}`;

    // Switch visual (ON if Pecora or k > 0)
    const switchOn = sim.topology === "pecora" || sim.k > 0;
    el.svgSwitchText.textContent = switchOn ? "ON" : "OFF";
    el.svgSwitchBlade.setAttribute("x2", switchOn ? "418" : "412");
    el.svgSwitchBlade.setAttribute("y2", switchOn ? "88" : "66");
    el.svgKReadout.textContent = sim.topology === "pecora" ? "Direct" : `k = ${sim.k.toFixed(2)}`;

    // Analog Galvanometer-style Error Meter needle (-58 deg at 0 error -> +58 deg at meterMax)
    const frac = Math.min(1, status.err / m.meterMax);
    const angleRad = (-58 + frac * 116) * (Math.PI / 180);
    const pivotX = 482, pivotY = 206, len = 48;
    const nx = pivotX + Math.sin(angleRad) * len;
    const ny = pivotY - Math.cos(angleRad) * len;
    el.svgMeterNeedle.setAttribute("x2", nx.toFixed(1));
    el.svgMeterNeedle.setAttribute("y2", ny.toFixed(1));
    el.svgMeterLabel.textContent = `Sync Error e(t) = ${status.err < 0.001 && status.err > 0 ? status.err.toExponential(1) : status.err.toFixed(2)}`;
  }

  function applyProcedure(procKey) {
    const p = PROCEDURES[procKey];
    if (!p) return;
    sim.procKey = procKey;
    sim.modelKey = p.modelKey;
    sim.topology = p.topology;
    const m = MODELS[sim.modelKey];

    el.bannerTitle.textContent = p.banner;
    el.svgModel1Label.textContent = m.svgLabel;
    el.svgDirText.textContent = p.dirText;

    // Reset coupling to 0 initially? Keep a sensible active default or k=0 if switching?
    // Set savedK to recommended sync value for that model/topology and start at k=0 so student can flip switch ON!
    sim.savedK = sim.topology === "unidirectional" ? m.defaultSyncKUni : m.defaultSyncKBi;
    if (sim.topology === "pecora") {
      sim.k = 0;
    } else if (sim.k > m.kMax) {
      sim.k = m.defaultSyncKBi;
    }

    el.couplingSlider.min = 0;
    el.couplingSlider.max = m.kMax;
    el.couplingSlider.step = m.kStep;
    el.couplingSlider.value = sim.k;
    el.couplingValue.textContent = sim.k.toFixed(2);

    const kc = sim.topology === "unidirectional" ? m.kCriticalUni : m.kCriticalBi;
    el.kcHint.innerHTML = sim.topology === "pecora" ? "(Direct x₁ drive)" : `(k<sub>c</sub> ≈ ${kc})`;
    el.couplingControlWrap.classList.toggle("disabled", sim.topology === "pecora");

    resetSimulation();
  }

  function resetSimulation() {
    const m = MODELS[sim.modelKey];
    const [x0, y0, z0] = m.init1;
    const factor = sim.modelKey === "chua" ? 0.2 : 1.0;
    const d = sim.delta0 * factor;

    sim.state = [x0, y0, z0, x0 + d, y0 - 0.6 * d, z0 + 0.4 * d];
    if (sim.topology === "pecora") {
      if (m.pecoraDrive === "x") sim.state[3] = sim.state[0];
      else sim.state[4] = sim.state[1];
    }
    sim.time = 0;
    sim.trail1 = [[sim.state[0], sim.state[1], sim.state[2]]];
    sim.trail2 = [[sim.state[3], sim.state[4], sim.state[5]]];
    sim.manifoldPts = [];
    sim.timeHist = [];

    const mInfo = getManifoldAxisInfo();
    el.manifoldSub.textContent = `(${mInfo.label}₁ vs ${mInfo.label}₂ → y = x)`;
    updateSchematicAndStatus();
  }

  function perturbOsc2() {
    const m = MODELS[sim.modelKey];
    const [px, py, pz] = m.perturbMag;
    if (!(sim.topology === "pecora" && m.pecoraDrive === "x")) sim.state[3] += px;
    if (!(sim.topology === "pecora" && m.pecoraDrive === "y")) sim.state[4] += py;
    sim.state[5] += pz;
  }

  // --------------------------------------------------------------------------
  // 6. Canvas Rendering (Crisp IITK Light-Theme Plots)
  // --------------------------------------------------------------------------
  const COLORS = {
    bg: "#ffffff",
    grid: "#e2e8f0",
    axis: "#64748b",
    text: "#334155",
    osc1: "#0284c7",
    osc2: "#dc143c",
    syncDiag: "#16a34a",
    errLine: "#d97706"
  };

  function prepareCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return null;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function projectPoint(pt, model, w, h) {
    const [cx, cy, cz] = model.center;
    const [sx, sy, sz] = model.scale3d;
    const nx = (pt[0] - cx) * sx;
    const ny = (pt[1] - cy) * sy;
    const nz = (pt[2] - cz) * sz;

    const halfMin = Math.min(w, h) * 0.37;
    const midX = w * 0.5;
    const midY = h * 0.52;

    if (sim.projection === "xy") return [midX + nx * halfMin, midY - ny * halfMin];
    if (sim.projection === "xz") return [midX + nx * halfMin, midY - nz * halfMin];
    if (sim.projection === "yz") return [midX + ny * halfMin, midY - nz * halfMin];

    const cosY = Math.cos(sim.yaw), sinY = Math.sin(sim.yaw);
    const cosP = Math.cos(sim.pitch), sinP = Math.sin(sim.pitch);
    const rx = nx * cosY - ny * sinY;
    const ry = nx * sinY + ny * cosY;
    const rz = ry * sinP + nz * cosP;
    return [midX + rx * halfMin, midY - rz * halfMin];
  }

  function drawPhaseSpace() {
    const prep = prepareCanvas(el.phaseCanvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const model = MODELS[sim.modelKey];

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle axes
    const origin = projectPoint(model.center, model, w, h);
    const axisLen = sim.modelKey === "chua" ? 1.5 : 14;
    const axes = [
      { vec: [model.center[0] + axisLen, model.center[1], model.center[2]], label: "X" },
      { vec: [model.center[0], model.center[1] + axisLen * (sim.modelKey === "chua" ? 0.25 : 1), model.center[2]], label: "Y" },
      { vec: [model.center[0], model.center[1], model.center[2] + axisLen], label: "Z" }
    ];
    ctx.lineWidth = 1;
    ctx.font = "10.5px Consolas, monospace";
    axes.forEach((a) => {
      const p = projectPoint(a.vec, model, w, h);
      ctx.strokeStyle = COLORS.grid;
      ctx.beginPath();
      ctx.moveTo(origin[0], origin[1]);
      ctx.lineTo(p[0], p[1]);
      ctx.stroke();
      ctx.fillStyle = COLORS.text;
      ctx.fillText(a.label, p[0] + 4, p[1] + 3);
    });

    function drawTrail(trail, color) {
      const n = trail.length;
      if (n < 2) return;
      const segs = 4;
      const chunk = Math.max(1, Math.floor(n / segs));
      for (let s = 0; s < segs; s++) {
        const start = s * chunk;
        const end = s === segs - 1 ? n - 1 : Math.min(n - 1, (s + 1) * chunk);
        if (end <= start) continue;
        ctx.beginPath();
        const p0 = projectPoint(trail[start], model, w, h);
        ctx.moveTo(p0[0], p0[1]);
        for (let i = start + 1; i <= end; i++) {
          const p = projectPoint(trail[i], model, w, h);
          ctx.lineTo(p[0], p[1]);
        }
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.25 + 0.72 * ((s + 1) / segs);
        ctx.lineWidth = 1.7;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const head = projectPoint(trail[n - 1], model, w, h);
      ctx.beginPath();
      ctx.arc(head[0], head[1], 4.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    drawTrail(sim.trail1, COLORS.osc1);
    drawTrail(sim.trail2, COLORS.osc2);
  }

  function drawManifold() {
    const prep = prepareCanvas(el.manifoldCanvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const mInfo = getManifoldAxisInfo();
    const [rMin, rMax] = mInfo.range;

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 42, r: 16, t: 14, b: 28 };
    const size = Math.min(w - pad.l - pad.r, h - pad.t - pad.b);
    const ox = pad.l + (w - pad.l - pad.r - size) * 0.5;
    const oy = pad.t + (h - pad.t - pad.b - size) * 0.5;

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const f = i / 4;
      ctx.beginPath();
      ctx.moveTo(ox + f * size, oy);
      ctx.lineTo(ox + f * size, oy + size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox, oy + f * size);
      ctx.lineTo(ox + size, oy + f * size);
      ctx.stroke();
    }

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = COLORS.syncDiag;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ox, oy + size);
    ctx.lineTo(ox + size, oy);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = COLORS.axis;
    ctx.strokeRect(ox, oy, size, size);

    ctx.fillStyle = COLORS.text;
    ctx.font = "11px Consolas, monospace";
    ctx.fillText(`${mInfo.label}₁`, ox + size * 0.5 - 6, oy + size + 18);
    ctx.fillText(`${mInfo.label}₂`, ox - 25, oy + size * 0.5 + 4);
    ctx.fillStyle = COLORS.syncDiag;
    ctx.fillText(`${mInfo.label}₂=${mInfo.label}₁`, ox + size - 48, oy + 14);

    const pts = sim.manifoldPts;
    const n = pts.length;
    if (n > 1) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const u = Math.max(0, Math.min(1, (pts[i][0] - rMin) / (rMax - rMin)));
        const v = Math.max(0, Math.min(1, (pts[i][1] - rMin) / (rMax - rMin)));
        const px = ox + u * size;
        const py = oy + (1 - v) * size;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = COLORS.osc1;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;

      const last = pts[n - 1];
      const lu = Math.max(0, Math.min(1, (last[0] - rMin) / (rMax - rMin)));
      const lv = Math.max(0, Math.min(1, (last[1] - rMin) / (rMax - rMin)));
      ctx.beginPath();
      ctx.arc(ox + lu * size, oy + (1 - lv) * size, 4, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.osc2;
      ctx.fill();
    }
  }

  function drawTimeSeries() {
    const prep = prepareCanvas(el.timeCanvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const model = MODELS[sim.modelKey];
    const [yMin, yMax] = model.rangeX;

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 40, r: 12, t: 12, b: 20 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gy = pad.t + (i / 4) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(pad.l + pw, gy);
      ctx.stroke();
    }

    const zeroY = pad.t + (1 - (0 - yMin) / (yMax - yMin)) * ph;
    ctx.strokeStyle = COLORS.axis;
    ctx.beginPath();
    ctx.moveTo(pad.l, zeroY);
    ctx.lineTo(pad.l + pw, zeroY);
    ctx.stroke();

    ctx.fillStyle = COLORS.text;
    ctx.font = "10.5px Consolas, monospace";
    ctx.fillText(yMax.toFixed(0), 6, pad.t + 10);
    ctx.fillText("0", 14, zeroY + 4);
    ctx.fillText(yMin.toFixed(0), 6, pad.t + ph);

    const hist = sim.timeHist;
    const n = hist.length;
    if (n < 2) return;

    function plotLine(prop, color, dashed) {
      ctx.save();
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const px = pad.l + (i / (sim.maxTimeHist - 1)) * pw;
        const norm = (hist[i][prop] - yMin) / (yMax - yMin);
        const py = pad.t + (1 - Math.max(0, Math.min(1, norm))) * ph;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.9;
      ctx.stroke();
      ctx.restore();
    }

    plotLine("x1", COLORS.osc1, false);
    plotLine("x2", COLORS.osc2, true);
  }

  function drawErrorPlot() {
    const prep = prepareCanvas(el.errorCanvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const model = MODELS[sim.modelKey];

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 48, r: 12, t: 12, b: 20 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    const hist = sim.timeHist;
    const n = hist.length;
    const isLog = sim.logScaleError;
    const logMin = -6, logMax = 2;

    let linMax = model.maxErrPlot;
    if (!isLog && n > 0) {
      let peak = 0;
      for (let i = 0; i < n; i++) if (hist[i].err > peak) peak = hist[i].err;
      linMax = Math.max(1, Math.min(model.maxErrPlot * 1.4, peak * 1.15));
    }

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = COLORS.text;
    ctx.font = "10.5px Consolas, monospace";

    for (let i = 0; i <= 4; i++) {
      const f = i / 4;
      const gy = pad.t + f * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(pad.l + pw, gy);
      ctx.stroke();
      if (isLog) {
        ctx.fillText(`1e${(logMax - f * (logMax - logMin)).toFixed(0)}`, 6, gy + 4);
      } else {
        ctx.fillText((linMax * (1 - f)).toFixed(1), 6, gy + 4);
      }
    }

    // Threshold line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = COLORS.syncDiag;
    const tNorm = isLog
      ? (Math.log10(Math.max(1e-6, model.syncErrThresh)) - logMin) / (logMax - logMin)
      : model.syncErrThresh / linMax;
    if (tNorm >= 0 && tNorm <= 1) {
      const ty = pad.t + (1 - tNorm) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, ty);
      ctx.lineTo(pad.l + pw, ty);
      ctx.stroke();
    }
    ctx.restore();

    if (n < 2) return;

    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const px = pad.l + (i / (sim.maxTimeHist - 1)) * pw;
      const norm = isLog
        ? (Math.log10(Math.max(1e-6, hist[i].err)) - logMin) / (logMax - logMin)
        : hist[i].err / linMax;
      const py = pad.t + (1 - Math.max(0, Math.min(1, norm))) * ph;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = COLORS.errLine;
    ctx.lineWidth = 2.1;
    ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // 7. k-Sweep Bifurcation Curve
  // --------------------------------------------------------------------------
  function runKSweep() {
    const modelKey = sim.modelKey;
    const topology = sim.topology === "pecora" ? "bidirectional" : sim.topology;
    const m = MODELS[modelKey];
    const numPts = 32;
    const points = [];
    let detectedKc = null;

    for (let idx = 0; idx < numPts; idx++) {
      const k = (idx / (numPts - 1)) * m.kMax;
      const [x0, y0, z0] = m.init1;
      const off = modelKey === "chua" ? 0.15 : 0.8;
      let s = [x0, y0, z0, x0 + off, y0 - 0.5 * off, z0 + 0.3 * off];

      for (let st = 0; st < 1400; st++) {
        s = rk4Step(s, m.dt, modelKey, topology, k, 0);
        if (!Number.isFinite(s[0]) || Math.abs(s[0]) > 1e4) {
          s = [x0, y0, z0, x0 + off, y0, z0];
          break;
        }
      }
      let sum = 0;
      for (let st = 0; st < 800; st++) {
        s = rk4Step(s, m.dt, modelKey, topology, k, 0);
        sum += computeError(s);
      }
      points.push({ k, meanErr: sum / 800 });
    }

    for (let i = 0; i < points.length; i++) {
      if (points[i].meanErr < m.syncErrThresh && points.slice(i).every((p) => p.meanErr < m.syncErrThresh * 2)) {
        detectedKc = points[i].k;
        break;
      }
    }

    sim.sweepResults = { modelKey, topology, points, detectedKc, kMax: m.kMax };
    el.sweepMeta.textContent = `${m.name} (${topology}) — ${detectedKc !== null ? `Detected k_c ≈ ${detectedKc.toFixed(2)}` : "No full sync in range"} | Click curve to jump to that k`;
    drawSweepChart();
  }

  function drawSweepChart() {
    const prep = prepareCanvas(el.sweepCanvas);
    if (!prep || !sim.sweepResults) return;
    const { ctx, w, h } = prep;
    const { points, detectedKc, kMax, modelKey } = sim.sweepResults;

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 55, r: 22, t: 20, b: 38 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const maxY = Math.max(1, ...points.map((p) => p.meanErr)) * 1.08;

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = COLORS.text;
    ctx.font = "11px Consolas, monospace";
    for (let i = 0; i <= 4; i++) {
      const f = i / 4;
      const gy = pad.t + f * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(pad.l + pw, gy);
      ctx.stroke();
      ctx.fillText((maxY * (1 - f)).toFixed(1), 8, gy + 4);
      ctx.fillText(((i / 4) * kMax).toFixed(1), pad.l + f * pw - 10, pad.t + ph + 16);
    }
    ctx.fillText("Coupling Strength k", pad.l + pw * 0.5 - 55, h - 6);

    if (detectedKc !== null) {
      const kx = pad.l + (detectedKc / kMax) * pw;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = COLORS.syncDiag;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(kx, pad.t);
      ctx.lineTo(kx, pad.t + ph);
      ctx.stroke();
      ctx.fillStyle = COLORS.syncDiag;
      ctx.fillText(`k_c ≈ ${detectedKc.toFixed(2)}`, kx + 6, pad.t + 14);
      ctx.restore();
    }

    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = pad.l + (p.k / kMax) * pw;
      const py = pad.t + (1 - p.meanErr / maxY) * ph;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = COLORS.osc1;
    ctx.lineWidth = 2.3;
    ctx.stroke();

    const thresh = MODELS[modelKey].syncErrThresh;
    points.forEach((p) => {
      const px = pad.l + (p.k / kMax) * pw;
      const py = pad.t + (1 - p.meanErr / maxY) * ph;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = p.meanErr < thresh ? COLORS.syncDiag : COLORS.osc2;
      ctx.fill();
    });
  }

  // --------------------------------------------------------------------------
  // 8. Animation Loop
  // --------------------------------------------------------------------------
  function stepSimulation() {
    const model = MODELS[sim.modelKey];
    const substeps = Math.max(1, Math.round(model.substepsAt1x * sim.speed));
    const mismatchFrac = sim.mismatchPct / 100.0;

    for (let i = 0; i < substeps; i++) {
      sim.state = rk4Step(sim.state, model.dt, sim.modelKey, sim.topology, sim.k, mismatchFrac);
      sim.time += model.dt;
      if (!Number.isFinite(sim.state[0]) || Math.abs(sim.state[0]) > 1e4) {
        resetSimulation();
        return;
      }
      if (i % 2 === 0) {
        sim.trail1.push([sim.state[0], sim.state[1], sim.state[2]]);
        sim.trail2.push([sim.state[3], sim.state[4], sim.state[5]]);
        if (sim.trail1.length > sim.trailLen) sim.trail1.shift();
        if (sim.trail2.length > sim.trailLen) sim.trail2.shift();
      }
    }

    const mInfo = getManifoldAxisInfo();
    sim.manifoldPts.push([sim.state[mInfo.idx1], sim.state[mInfo.idx2]]);
    if (sim.manifoldPts.length > sim.maxManifoldPts) sim.manifoldPts.shift();

    sim.timeHist.push({
      t: sim.time,
      x1: sim.state[0],
      x2: sim.state[3],
      err: computeError(sim.state)
    });
    if (sim.timeHist.length > sim.maxTimeHist) sim.timeHist.shift();
  }

  function animate() {
    if (sim.running && el.sections.simulation.classList.contains("active")) {
      stepSimulation();
      updateSchematicAndStatus();
    }
    if (el.sections.simulation.classList.contains("active")) {
      drawPhaseSpace();
      drawManifold();
      drawTimeSeries();
      drawErrorPlot();
    }
    requestAnimationFrame(animate);
  }

  // --------------------------------------------------------------------------
  // 9. Quizzes (Pretest & Posttest)
  // --------------------------------------------------------------------------
  const PRETEST_QS = [
    {
      q: "1. What characterizes a chaotic dynamical system?",
      opts: ["Linear periodicity", "Sensitive dependence on initial conditions (λ₁ > 0)", "Zero energy dissipation", "Constant steady state"],
      ans: 1
    },
    {
      q: "2. What happens to two identical uncoupled chaotic oscillators (k = 0) with a tiny initial offset?",
      opts: ["They stay identically locked", "They diverge exponentially over time", "They both decay to zero", "They oscillate sinusoidally"],
      ans: 1
    },
    {
      q: "3. Which theorem/method demonstrated in 1990 that chaotic subsystems can synchronize via a single drive signal?",
      opts: ["Ohm's Law", "Pecora–Carroll Drive–Response", "Fourier Transform", "Kirchhoff's Current Law"],
      ans: 1
    }
  ];

  const POSTTEST_QS = [
    {
      q: "1. In the x₁ vs x₂ synchronization manifold plot, complete synchronization appears as:",
      opts: ["A filled random square", "A horizontal line", "Collapse onto the 45° diagonal y = x", "A circle around the origin"],
      ans: 2
    },
    {
      q: "2. When coupling strength k exceeds k_c in Log₁₀ error view, e(t) decays linearly because:",
      opts: ["The transverse Lyapunov exponent becomes negative", "The oscillators stop being chaotic", "The time step dt becomes zero", "Parameter mismatch increases"],
      ans: 0
    },
    {
      q: "3. What happens when a 4% parameter mismatch (Δ = 4%) is present between coupled oscillators?",
      opts: ["Error reaches exact zero", "Practical/quasi-synchronization with a small bounded residual error", "Oscillators become linear", "Coupling becomes infinite"],
      ans: 1
    }
  ];

  function renderQuiz(container, questions, prefix) {
    container.innerHTML = questions
      .map(
        (item, idx) => `
        <div class="quiz-item">
          <p>${item.q}</p>
          ${item.opts
            .map(
              (opt, oIdx) =>
                `<label class="quiz-opt"><input type="radio" name="${prefix}_${idx}" value="${oIdx}"> ${opt}</label>`
            )
            .join("")}
        </div>`
      )
      .join("");
  }

  function gradeQuiz(questions, prefix, scoreEl) {
    let score = 0;
    questions.forEach((item, idx) => {
      const checked = document.querySelector(`input[name="${prefix}_${idx}"]:checked`);
      if (checked && parseInt(checked.value, 10) === item.ans) score++;
    });
    scoreEl.textContent = `Score: ${score} / ${questions.length} (${Math.round((score / questions.length) * 100)}%)`;
  }

  // --------------------------------------------------------------------------
  // 10. Event Bindings
  // --------------------------------------------------------------------------
  function switchSection(secKey) {
    el.navItemBtns.forEach((b) => b.classList.toggle("active", b.dataset.section === secKey));
    Object.entries(el.sections).forEach(([k, sec]) => {
      const active = k === secKey;
      sec.classList.toggle("hidden", !active);
      sec.classList.toggle("active", active);
    });
    el.navMenu.classList.add("hidden");
    el.menuToggleBtn.setAttribute("aria-expanded", "false");
  }

  el.menuToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = el.navMenu.classList.toggle("hidden");
    el.menuToggleBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  document.addEventListener("click", (e) => {
    if (!el.navMenu.classList.contains("hidden") && !el.navMenu.contains(e.target) && !el.menuToggleBtn.contains(e.target)) {
      el.navMenu.classList.add("hidden");
      el.menuToggleBtn.setAttribute("aria-expanded", "false");
    }
  });

  el.navItemBtns.forEach((btn) => btn.addEventListener("click", () => switchSection(btn.dataset.section)));
  el.logoHomeLink.addEventListener("click", (e) => {
    e.preventDefault();
    switchSection("simulation");
  });
  el.gotoSimBtns.forEach((btn) => btn.addEventListener("click", () => switchSection("simulation")));

  // Pink Slide-Out Procedure Panel
  el.openProcedureBtn.addEventListener("click", () => el.sidePanel.classList.toggle("open"));
  el.closeProcedureBtn.addEventListener("click", () => el.sidePanel.classList.remove("open"));

  // Procedure Dropdown
  el.procedureSelect.addEventListener("change", (e) => applyProcedure(e.target.value));

  // Clickable Red Coupling Switch on Schematic
  function toggleCouplingSwitch() {
    if (sim.topology === "pecora") return;
    if (sim.k > 0) {
      sim.savedK = sim.k;
      sim.k = 0;
    } else {
      const m = MODELS[sim.modelKey];
      sim.k = sim.savedK > 0 ? sim.savedK : (sim.topology === "unidirectional" ? m.defaultSyncKUni : m.defaultSyncKBi);
    }
    el.couplingSlider.value = sim.k;
    el.couplingValue.textContent = sim.k.toFixed(2);
    updateSchematicAndStatus();
  }
  el.svgCouplingSwitch.addEventListener("click", toggleCouplingSwitch);
  el.svgCouplingSwitch.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleCouplingSwitch();
    }
  });

  // Sliders
  el.couplingSlider.addEventListener("input", (e) => {
    sim.k = parseFloat(e.target.value);
    if (sim.k > 0) sim.savedK = sim.k;
    el.couplingValue.textContent = sim.k.toFixed(2);
    updateSchematicAndStatus();
  });

  el.mismatchSlider.addEventListener("input", (e) => {
    sim.mismatchPct = parseFloat(e.target.value);
    el.mismatchValue.textContent = `${sim.mismatchPct.toFixed(1)}%`;
  });

  el.delta0Slider.addEventListener("input", (e) => {
    sim.delta0 = parseFloat(e.target.value);
    el.delta0Value.textContent = sim.delta0.toFixed(2);
  });

  el.speedSlider.addEventListener("input", (e) => {
    sim.speed = parseFloat(e.target.value);
    el.speedValue.textContent = `${sim.speed.toFixed(2).replace(/\.00$/, ".0")}×`;
  });

  // Bottom Yellow Buttons
  el.playPauseBtn.addEventListener("click", () => {
    sim.running = !sim.running;
    el.playPauseBtn.textContent = sim.running ? "❚❚ Pause" : "▶ Resume";
  });

  el.resetBtn.addEventListener("click", resetSimulation);
  el.perturbBtn.addEventListener("click", perturbOsc2);

  el.recordBtn.addEventListener("click", () => {
    const status = getSyncStatus();
    const proc = PROCEDURES[sim.procKey];
    if (sim.obsCount === 0) el.obsTableBody.innerHTML = "";
    sim.obsCount++;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${sim.obsCount}</td>
      <td>${proc.label}</td>
      <td>${sim.topology === "pecora" ? "Direct" : sim.k.toFixed(2)}</td>
      <td>${sim.mismatchPct.toFixed(1)}%</td>
      <td>${status.err < 0.001 && status.err > 0 ? status.err.toExponential(2) : status.err.toFixed(3)}</td>
      <td>${status.corr.toFixed(4)}</td>
      <td><strong>${status.label}</strong></td>
    `;
    el.obsTableBody.appendChild(tr);
  });

  el.clearTableBtn.addEventListener("click", () => {
    sim.obsCount = 0;
    el.obsTableBody.innerHTML = `<tr class="empty-row"><td colspan="7">No readings recorded yet. Adjust parameters and click <strong>+ Record Reading</strong> to log observations.</td></tr>`;
  });

  el.toggleSweepBtn.addEventListener("click", () => {
    el.sweepPanel.classList.remove("hidden");
    runKSweep();
    el.sweepPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  el.closeSweepBtn.addEventListener("click", () => el.sweepPanel.classList.add("hidden"));

  el.sweepCanvas.addEventListener("click", (e) => {
    if (!sim.sweepResults || sim.topology === "pecora") return;
    const rect = el.sweepCanvas.getBoundingClientRect();
    const padL = 55, padR = 22, pw = rect.width - padL - padR;
    const x = e.clientX - rect.left - padL;
    if (x < 0 || x > pw) return;
    sim.k = Math.round(((x / pw) * sim.sweepResults.kMax) * 100) / 100;
    el.couplingSlider.value = sim.k;
    el.couplingValue.textContent = sim.k.toFixed(2);
    resetSimulation();
  });

  // Plot Controls
  el.projSelect.addEventListener("change", (e) => {
    sim.projection = e.target.value;
    el.phaseSub.textContent = sim.projection === "3d" ? "(Drag to rotate 3D)" : `(${sim.projection.toUpperCase()} projection)`;
  });
  el.clearManifoldBtn.addEventListener("click", () => { sim.manifoldPts = []; });
  el.logToggleBtn.addEventListener("click", () => {
    sim.logScaleError = !sim.logScaleError;
    el.logToggleBtn.setAttribute("aria-pressed", String(sim.logScaleError));
  });

  // 3D Rotation Dragging
  let dragging = false, lastX = 0, lastY = 0;
  el.phaseCanvas.addEventListener("pointerdown", (e) => {
    if (sim.projection !== "3d") return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    el.phaseCanvas.setPointerCapture(e.pointerId);
  });
  el.phaseCanvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    sim.yaw += (e.clientX - lastX) * 0.008;
    sim.pitch = Math.max(-1.45, Math.min(1.45, sim.pitch + (e.clientY - lastY) * 0.008));
    lastX = e.clientX;
    lastY = e.clientY;
  });
  el.phaseCanvas.addEventListener("pointerup", () => { dragging = false; });

  // Quizzes & Header Modals
  renderQuiz(el.pretestContainer, PRETEST_QS, "pre");
  renderQuiz(el.posttestContainer, POSTTEST_QS, "post");
  el.submitPretestBtn.addEventListener("click", () => gradeQuiz(PRETEST_QS, "pre", el.pretestScore));
  el.submitPosttestBtn.addEventListener("click", () => gradeQuiz(POSTTEST_QS, "post", el.posttestScore));

  el.rateBtn.addEventListener("click", () => {
    el.modalTitle.textContent = "Rate This Virtual Lab";
    el.modalBody.innerHTML = "<p>Thank you for using the <strong>Synchronization of Coupled Chaotic Oscillators</strong> Virtual Lab! Feedback helps improve virtual laboratory demonstrations.</p>";
    el.infoModal.classList.remove("hidden");
  });
  el.bugBtn.addEventListener("click", () => {
    el.modalTitle.textContent = "About This Virtual Lab";
    el.modalBody.innerHTML = "<p>Interactive RK4 simulation modeling <strong>Lorenz</strong>, <strong>Rössler</strong>, and <strong>Chua's Circuit</strong> chaotic synchronization across bidirectional, master–slave, and Pecora–Carroll coupling topologies.</p>";
    el.infoModal.classList.remove("hidden");
  });
  el.closeModalBtn.addEventListener("click", () => el.infoModal.classList.add("hidden"));
  el.infoModal.addEventListener("click", (e) => {
    if (e.target === el.infoModal) el.infoModal.classList.add("hidden");
  });

  window.addEventListener("resize", () => {
    if (!el.sweepPanel.classList.contains("hidden")) drawSweepChart();
  });

  // --------------------------------------------------------------------------
  // 11. Boot
  // --------------------------------------------------------------------------
  applyProcedure("lorenz_bi");
  requestAnimationFrame(animate);
})();
//Your JavaScript goes in here
