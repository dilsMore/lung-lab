// Shared state key so clicking into a simulation page carries current exposure levels
const STORAGE_KEY = "lung_lab_state_v1";

const defaultState = {
  puffs: 0,
  acuteIrritation: 0,    // 0 - 100 (recovers quickly with fresh air)
  remodelling: 0,        // 0 - 100 (structural thickening, slow recovery)
  stiffness: 0,          // 0 - 100 (collagen/fibrosis stiffness)
  nicotineLoad: 0,       // 0 - 100 (drives vasoconstriction & heart rate)
  power: 25,
  nicotine: 20,
  flavour: "mint",
  lastExposureType: "none"
};

let state = loadState();
let vaporAlpha = 0;

function loadState() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultState, ...JSON.parse(saved) } : { ...defaultState };
  } catch (e) {
    return { ...defaultState };
  }
}

function saveState() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
  updateScopeLinks();
}

// DOM Elements
const btnVape = document.getElementById("btn-vape");
const btnCig = document.getElementById("btn-cig");
const btnAir = document.getElementById("btn-air");
const btnReset = document.getElementById("btn-reset");

const sliderPower = document.getElementById("vape-power");
const sliderNic = document.getElementById("vape-nic");
const selectFlavour = document.getElementById("vape-flavour");

const powerLabel = document.getElementById("power-label");
const nicLabel = document.getElementById("nic-label");

// Initialize controls from state
sliderPower.value = state.power;
sliderNic.value = state.nicotine;
selectFlavour.value = state.flavour;

sliderPower.addEventListener("input", () => {
  state.power = Number(sliderPower.value);
  updateUI();
  saveState();
});

sliderNic.addEventListener("input", () => {
  state.nicotine = Number(sliderNic.value);
  updateUI();
  saveState();
});

selectFlavour.addEventListener("change", () => {
  state.flavour = selectFlavour.value;
  updateUI();
  saveState();
});

btnVape.addEventListener("click", () => {
  state.puffs += 1;
  state.lastExposureType = "vape";
  vaporAlpha = 0.95;

  const heatFactor = state.power / 40; // 0.25 to 2.0
  const nicFactor = state.nicotine / 25; // 0 to 2.0

  let flavourIrritation = 4;
  let flavourRemodel = 1.6;
  let msg = "";

  if (state.flavour === "mint") {
    flavourIrritation = 3.5;
    flavourRemodel = 2.0;
    msg = "❄️ Menthol cools throat nerves so the puff feels smooth, hiding deep airway irritation!";
  } else if (state.flavour === "berry") {
    flavourIrritation = 6.5;
    flavourRemodel = 2.5;
    msg = "🍓 Sweet flavouring aldehydes trigger goblet cells to pump out thick mucus!";
  } else if (state.flavour === "custard") {
    flavourIrritation = 7.5;
    flavourRemodel = 3.8;
    msg = "🧁 Creamy buttery additives + high heat stress small bronchioles and accelerate scarring!";
  } else {
    flavourIrritation = 4.0;
    flavourRemodel = 1.5;
    msg = "💧 Heated PG/VG ultrafine droplets coat cilia and trigger mild airway tightening.";
  }

  if (state.power >= 55) {
    msg += " ⚡ High coil wattage generated extra thermal carbonyls!";
  }

  state.acuteIrritation = Math.min(100, state.acuteIrritation + flavourIrritation * heatFactor + 4);
  state.remodelling = Math.min(100, state.remodelling + flavourRemodel * heatFactor);
  state.stiffness = Math.min(100, state.stiffness + 1.4 * heatFactor);
  state.nicotineLoad = Math.min(100, state.nicotineLoad + 14 * nicFactor + 2);

  setCallout(msg);
  updateUI();
  saveState();
});

btnCig.addEventListener("click", () => {
  state.puffs += 1;
  state.lastExposureType = "cigarette";
  vaporAlpha = 1.0;

  state.acuteIrritation = Math.min(100, state.acuteIrritation + 16);
  state.remodelling = Math.min(100, state.remodelling + 5.5);
  state.stiffness = Math.min(100, state.stiffness + 4.5);
  state.nicotineLoad = Math.min(100, state.nicotineLoad + 22);

  setCallout("🚬 Combustion smoke delivers tar, carbon monoxide, and hot particulates—rapidly paralyzing cilia and stiffening lung tissue!");
  updateUI();
  saveState();
});

btnAir.addEventListener("click", () => {
  state.acuteIrritation = Math.max(0, state.acuteIrritation - 18);
  state.nicotineLoad = Math.max(0, state.nicotineLoad - 20);
  // Structural remodelling & stiffness recover much more slowly than acute irritation!
  state.remodelling = Math.max(0, state.remodelling - 3.5);
  state.stiffness = Math.max(0, state.stiffness - 2.5);

  setCallout("🌿 Clean air calms smooth muscle spasm quickly, though thickened airway walls take much longer to remodel back!");
  updateUI();
  saveState();
});

btnReset.addEventListener("click", () => {
  state = { ...defaultState };
  sliderPower.value = state.power;
  sliderNic.value = state.nicotine;
  selectFlavour.value = state.flavour;
  setCallout("🔄 Lab reset! Lungs, airways, blood vessels, and lymph nodes are back to healthy baseline.");
  updateUI();
  saveState();
});

function setCallout(text) {
  document.getElementById("callout-text").innerHTML = text;
}

// Pass live parameters via URL query string so standalone simulation pages can read them immediately
function updateScopeLinks() {
  const params = new URLSearchParams({
    remodel: Math.round(state.remodelling),
    acute: Math.round(state.acuteIrritation),
    stiff: Math.round(state.stiffness),
    nic: Math.round(state.nicotineLoad)
  }).toString();

  document.getElementById("link-airway").href = `simulations/airway.html?${params}`;
  document.getElementById("link-vessel").href = `simulations/blood-vessel.html?${params}`;
  document.getElementById("link-lymph").href = `simulations/lymph-nodes.html?${params}`;
}

function updateUI() {
  const heatText = state.power < 25 ? "Cool" : state.power < 50 ? "Warm" : "Hot Coil!";
  powerLabel.textContent = `${state.power} W (${heatText})`;
  nicLabel.textContent = `${state.nicotine} mg/mL`;
  document.getElementById("puff-counter").textContent = `${state.puffs} Puffs`;

  // Vitals calculation
  const hr = Math.round(72 + state.nicotineLoad * 0.48 + state.stiffness * 0.22);
  const rr = Math.round(14 + (state.acuteIrritation * 0.1 + state.stiffness * 0.14));
  const spo2 = Math.max(86, Math.round(99 - (state.remodelling * 0.06 + state.stiffness * 0.06)));

  document.getElementById("hr-val").textContent = hr;
  document.getElementById("rr-val").textContent = rr;
  document.getElementById("spo2-val").textContent = `${spo2}%`;

  // Progress bars
  document.getElementById("acute-txt").textContent = `${Math.round(state.acuteIrritation)}%`;
  document.getElementById("bar-acute").style.width = `${state.acuteIrritation}%`;

  document.getElementById("remodel-txt").textContent = `${Math.round(state.remodelling)}%`;
  document.getElementById("bar-remodel").style.width = `${state.remodelling}%`;

  document.getElementById("stiff-txt").textContent = `${Math.round(state.stiffness)}%`;
  document.getElementById("bar-stiff").style.width = `${state.stiffness}%`;

  // Lung Badge & Colors
  const badge = document.getElementById("lung-state-badge");
  const lungLeft = document.getElementById("lung-left");
  const lungRight = document.getElementById("lung-right");
  const scarOverlay = document.getElementById("scar-overlay");
  const bronchi = document.getElementById("bronchi-paths");

  const severity = Math.max(state.remodelling, state.stiffness);
  if (severity < 20 && state.acuteIrritation < 25) {
    badge.textContent = "Healthy & Elastic";
    badge.style.color = "#059669";
    lungLeft.setAttribute("fill", "#fb7185");
    lungRight.setAttribute("fill", "#fb7185");
  } else if (severity < 55) {
    badge.textContent = "Irritated & Narrowing";
    badge.style.color = "#d97706";
    lungLeft.setAttribute("fill", "#e879f9");
    lungRight.setAttribute("fill", "#e879f9");
  } else {
    badge.textContent = "Stiff & Remodelled!";
    badge.style.color = "#dc2626";
    lungLeft.setAttribute("fill", "#94a3b8");
    lungRight.setAttribute("fill", "#94a3b8");
  }

  scarOverlay.setAttribute("opacity", (state.stiffness / 100).toFixed(2));
  const airwayWidth = Math.max(1.5, 4.2 - (state.acuteIrritation * 0.015 + state.remodelling * 0.015));
  bronchi.setAttribute("stroke-width", airwayWidth.toFixed(2));

  // Character Facial Expression
  const mouth = document.getElementById("face-mouth");
  const sweat = document.getElementById("sweat-drops");
  if (severity > 50 || state.acuteIrritation > 60) {
    mouth.setAttribute("d", "M162 166 Q180 150 198 166"); // Strained frown
    sweat.setAttribute("opacity", "1");
  } else if (severity > 20 || state.acuteIrritation > 25) {
    mouth.setAttribute("d", "M164 160 L196 160"); // Flat worried mouth
    sweat.setAttribute("opacity", "0.4");
  } else {
    mouth.setAttribute("d", "M162 156 Q180 172 198 156"); // Happy smile
    sweat.setAttribute("opacity", "0");
  }

  // Scope descriptions
  document.getElementById("desc-airway").textContent =
    state.remodelling > 45
      ? "Thickened smooth muscle & excess mucus narrowing the lumen!"
      : state.acuteIrritation > 25
      ? "Temporary bronchoconstriction & slowed cilia beating."
      : "Open lumen, active cilia sweeping cleanly, thin smooth muscle.";

  document.getElementById("desc-vessel").textContent =
    state.nicotineLoad > 45
      ? "Nicotine-driven vasoconstriction & stiffened endothelial wall!"
      : "Relaxed endothelium, steady red blood cell flow, normal pressure.";

  document.getElementById("desc-lymph").textContent =
    state.remodelling > 35 || state.acuteIrritation > 35
      ? "Clearance congested; activated macrophages & cytokines trafficking to nodes."
      : "Clear interstitial drainage; resident immune cells patrolling calmly.";

  document.getElementById("desc-alveoli").textContent =
    state.stiffness > 45
      ? "Stiff collagen fibers limit expansion; slower oxygen diffusion."
      : "Elastic air sacs expanding easily for fast oxygen transfer.";
}

// Mini Scope Canvas Renderers
const cAirway = document.getElementById("canvas-airway").getContext("2d");
const cVessel = document.getElementById("canvas-vessel").getContext("2d");
const cLymph = document.getElementById("canvas-lymph").getContext("2d");
const cAlveoli = document.getElementById("canvas-alveoli").getContext("2d");

let t = 0;
function animate() {
  t += 0.04;

  // Passive slow recovery over time
  if (state.acuteIrritation > 0) state.acuteIrritation = Math.max(0, state.acuteIrritation - 0.015);
  if (state.nicotineLoad > 0) state.nicotineLoad = Math.max(0, state.nicotineLoad - 0.015);
  if (vaporAlpha > 0) vaporAlpha = Math.max(0, vaporAlpha - 0.012);

  // Character Breathing & Heartbeat SVG Animation
  const breathRate = 1.6 + (state.stiffness * 0.025 + state.acuteIrritation * 0.02);
  const breathAmp = Math.max(0.03, 0.11 - state.stiffness * 0.0007);
  const lungScale = 1 + Math.sin(t * breathRate) * breathAmp;
  const lungsGroup = document.getElementById("lungs-group");
  if (lungsGroup) {
    lungsGroup.setAttribute("transform", `translate(180, 304) scale(${lungScale.toFixed(3)})`);
  }

  const heartBeat = 1 + Math.pow(Math.max(0, Math.sin(t * (3.2 + state.nicotineLoad * 0.03))), 6) * 0.25;
  const heartIcon = document.getElementById("heart-icon");
  if (heartIcon) {
    heartIcon.setAttribute("transform", `translate(180, 314) scale(${heartBeat.toFixed(3)})`);
  }

  const vaporCloud = document.getElementById("vapor-cloud");
  if (vaporCloud) {
    vaporCloud.setAttribute("opacity", vaporAlpha.toFixed(2));
    vaporCloud.setAttribute("transform", `translate(${(1 - vaporAlpha) * 24}, ${(1 - vaporAlpha) * -14})`);
  }

  drawAirwayMini();
  drawVesselMini();
  drawLymphMini();
  drawAlveoliMini();

  requestAnimationFrame(animate);
}

function drawAirwayMini() {
  const ctx = cAirway;
  ctx.clearRect(0, 0, 140, 100);
  const cx = 70, cy = 50;
  const outerR = 40;
  const wallThick = 8 + (state.remodelling * 0.14) + (state.acuteIrritation * 0.08);
  const lumenR = Math.max(8, outerR - wallThick);

  // Outer smooth muscle ring
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = state.remodelling > 40 ? "#be123c" : "#fb7185";
  ctx.fill();

  // Inner lumen
  ctx.beginPath();
  ctx.arc(cx, cy, lumenR, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b";
  ctx.fill();

  // Cilia hair ticks
  const ciliaCount = 18;
  for (let i = 0; i < ciliaCount; i++) {
    const a = (i / ciliaCount) * Math.PI * 2 + Math.sin(t * 3 + i) * (state.acuteIrritation > 50 ? 0.02 : 0.14);
    const x1 = cx + Math.cos(a) * lumenR;
    const y1 = cy + Math.sin(a) * lumenR;
    const x2 = cx + Math.cos(a) * (lumenR - 4);
    const y2 = cy + Math.sin(a) * (lumenR - 4);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Mucus pool if irritated
  if (state.acuteIrritation > 20 || state.remodelling > 20) {
    ctx.beginPath();
    ctx.arc(cx, cy + lumenR * 0.45, Math.min(lumenR * 0.55, (state.acuteIrritation + state.remodelling) * 0.12), 0, Math.PI);
    ctx.fillStyle = "#a3e635";
    ctx.fill();
  }
}

function drawVesselMini() {
  const ctx = cVessel;
  ctx.clearRect(0, 0, 140, 100);
  const constrict = (state.nicotineLoad * 0.12) + (state.remodelling * 0.06);
  const topY = 24 + constrict;
  const botY = 76 - constrict;

  // Vessel walls
  ctx.fillStyle = "#e11d48";
  ctx.fillRect(0, topY - 8, 140, 8);
  ctx.fillRect(0, botY, 140, 8);

  // Bloodstream background
  ctx.fillStyle = "#4c0519";
  ctx.fillRect(0, topY, 140, botY - topY);

  // Red Blood Cells
  const speed = 1.4 + state.nicotineLoad * 0.025;
  for (let i = 0; i < 7; i++) {
    const x = ((i * 24 + t * 28 * speed) % 156) - 8;
    const y = (topY + botY) / 2 + Math.sin(t * 2 + i) * ((botY - topY) * 0.22);
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f43f5e";
    ctx.fill();
  }
}

function drawLymphMini() {
  const ctx = cLymph;
  ctx.clearRect(0, 0, 140, 100);

  // Lymphatic channel
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 28, 124, 44);

  // Lymph node oval on right
  const nodeScale = 1 + (state.remodelling + state.acuteIrritation) * 0.0025;
  ctx.beginPath();
  ctx.ellipse(106, 50, 22 * nodeScale, 28 * nodeScale, 0, 0, Math.PI * 2);
  ctx.fillStyle = state.remodelling > 35 ? "#f59e0b" : "#14b8a6";
  ctx.fill();

  // Immune cells & debris particles moving toward node
  const count = 4 + Math.round((state.acuteIrritation + state.remodelling) / 20);
  for (let i = 0; i < count; i++) {
    const x = ((i * 22 + t * 18) % 95) + 12;
    const y = 40 + (i % 3) * 10;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? "#fef08a" : "#94a3b8";
    ctx.fill();
  }
}

function drawAlveoliMini() {
  const ctx = cAlveoli;
  ctx.clearRect(0, 0, 140, 100);
  const pulse = Math.sin(t * 2.2) * Math.max(1, 5 - state.stiffness * 0.04);

  const centers = [
    [52, 42, 18],
    [86, 42, 18],
    [68, 66, 20]
  ];

  centers.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r + pulse, 0, Math.PI * 2);
    ctx.fillStyle = state.stiffness > 45 ? "#64748b" : "#38bdf8";
    ctx.fill();
    ctx.strokeStyle = state.stiffness > 45 ? "#cbd5e1" : "#bae6fd";
    ctx.lineWidth = 2 + state.stiffness * 0.03;
    ctx.stroke();
  });
}

updateUI();
updateScopeLinks();
animate();
