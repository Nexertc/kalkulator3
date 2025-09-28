// ---------------------------
// Kalkulator
// ---------------------------
const display = document.getElementById("display");
let expression = "0";

function updateDisplay() {
  display.innerText = expression;
  display.scrollTop = display.scrollHeight;
}

function appendValue(val) {
  if (expression === "0" || expression === "Error") {
    expression = val;
  } else {
    expression += val;
  }
  updateDisplay();
}

function clearDisplay() {
  expression = "0";
  updateDisplay();
}

function backspace() {
  if (expression === "Error") {
    expression = "0";
  } else {
    expression = expression.slice(0, -1) || "0";
  }
  updateDisplay();
}

// safe eval using Function constructor (still caution — only for simple calculator)
function safeEval(expr) {
  // whitelist characters: numbers, operators, parentheses, decimal, spaces
  if (!/^[0-9+\-*/().\s%]+$/.test(expr)) {
    throw new Error("Invalid characters");
  }
  return Function('"use strict";return (' + expr + ')')();
}

function calculateResult() {
  try {
    let exp = expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/%/g, "/100");
    const result = safeEval(exp);
    expression = String(result);
  } catch {
    expression = "Error";
  }
  updateDisplay();
}

function percent() {
  try {
    let exp = expression.replace(/×/g, "*").replace(/÷/g, "/");
    const result = safeEval(exp) / 100;
    expression = String(result);
  } catch {
    expression = "Error";
  }
  updateDisplay();
}

function sqrt() {
  try {
    let val = safeEval(expression.replace(/×/g, "*").replace(/÷/g, "/"));
    expression = String(Math.sqrt(val));
  } catch {
    expression = "Error";
  }
  updateDisplay();
}

function power() {
  try {
    let val = safeEval(expression.replace(/×/g, "*").replace(/÷/g, "/"));
    expression = String(val ** 2);
  } catch {
    expression = "Error";
  }
  updateDisplay();
}

function toggleSign() {
  try {
    let val = safeEval(expression.replace(/×/g, "*").replace(/÷/g, "/"));
    expression = String(-val);
  } catch {
    expression = "Error";
  }
  updateDisplay();
}

// Initialize display
updateDisplay();


// ---------------------------
// PWA Install handling (register-sw.js does SW registration)
// ---------------------------
let deferredPrompt;
const installBtn = document.getElementById("installBtn");

function isInStandaloneMode() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

// Hide install button if already in standalone or if start_url indicates PWA
if (isInStandaloneMode() || window.location.search.includes("source=pwa")) {
  installBtn.style.display = "none";
}

// beforeinstallprompt: show button (if not in PWA)
window.addEventListener("beforeinstallprompt", (e) => {
  if (isInStandaloneMode()) return;
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = "block";
  installBtn.setAttribute("aria-hidden", "false");
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  console.log("User choice:", outcome);
  installBtn.style.display = "none";
  deferredPrompt = null;
});

window.addEventListener("appinstalled", () => {
  console.log("PWA installed");
  installBtn.style.display = "none";
  deferredPrompt = null;
});
