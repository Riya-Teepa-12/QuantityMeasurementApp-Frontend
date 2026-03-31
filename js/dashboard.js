/* ─────────────────────────────────────────
   AUTH
───────────────────────────────────────── */
const user = localStorage.getItem("user");
if (!user) {
  window.location.href = "login.html";
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */
const units = {
  length:      ["meter", "kilometer", "feet", "inches"],
  weight:      ["gram", "kilogram"],
  temperature: ["celsius", "fahrenheit"],
  volume:      ["liter", "milliliter"]
};

const conversionFactors = {
  length: {
    meter:     1,
    kilometer: 1000,
    feet:      0.3048,
    inches:    0.0254
  },
  weight: {
    gram:     1,
    kilogram: 1000
  },
  volume: {
    liter:      1,
    milliliter: 0.001
  },
  temperature: {
    celsius:    (c) => c,
    fahrenheit: (f) => (f - 32) * 5 / 9
  }
};

/* ─────────────────────────────────────────
   STATE
───────────────────────────────────────── */
let currentType   = "length";
let currentAction = "arithmetic";

/* ─────────────────────────────────────────
   INIT
───────────────────────────────────────── */
loadUnits();

document.getElementById("fromValue").oninput  = calculate;
document.getElementById("toValue").oninput    = calculate;
document.getElementById("fromUnit").onchange  = calculate;
document.getElementById("toUnit").onchange    = calculate;

/* ─────────────────────────────────────────
   SELECT TYPE
───────────────────────────────────────── */
function selectType(type, el) {
  currentType = type;
  document.querySelectorAll(".card").forEach(c => c.classList.remove("active"));
  el.classList.add("active");
  loadUnits();
}

/* ─────────────────────────────────────────
   SELECT ACTION
───────────────────────────────────────── */
function setAction(action, el) {
  currentAction = action;
  document.querySelectorAll(".actions button").forEach(b => b.classList.remove("active"));
  el.classList.add("active");

  const toInput = document.getElementById("toValue");

  if (action === "conversion") {
    toInput.setAttribute("readonly", true);
    toInput.value = "";
  } else {
    toInput.removeAttribute("readonly");
  }

  calculate();
}

/* ─────────────────────────────────────────
   LOAD UNITS
───────────────────────────────────────── */
function loadUnits() {
  const from = document.getElementById("fromUnit");
  const to   = document.getElementById("toUnit");

  from.innerHTML = "";
  to.innerHTML   = "";

  units[currentType].forEach(u => {
    from.innerHTML += `<option>${u}</option>`;
    to.innerHTML   += `<option>${u}</option>`;
  });

  calculate();
}

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
function normalizeValue(value, unit, type) {
  if (type === "temperature") {
    if (unit === "celsius")    return value;
    if (unit === "fahrenheit") return (value - 32) * 5 / 9;
  }

  const factors = conversionFactors[type];
  if (!factors || !factors[unit]) return NaN;
  return value * factors[unit];
}

function convertUnits(value, fromUnit, toUnit, type) {
  if (type === "temperature") {
    if (fromUnit === "celsius"    && toUnit === "fahrenheit") return ((value * 9 / 5) + 32).toFixed(2);
    if (fromUnit === "fahrenheit" && toUnit === "celsius")    return ((value - 32) * 5 / 9).toFixed(2);
    return value;
  }

  const factors = conversionFactors[type];
  const base    = value * factors[fromUnit];
  return base / factors[toUnit];
}

/* ─────────────────────────────────────────
   CALCULATE
───────────────────────────────────────── */
function calculate() {
  const v1 = parseFloat(document.getElementById("fromValue").value);
  const u1 = document.getElementById("fromUnit").value;
  const u2 = document.getElementById("toUnit").value;

  let resultText = "";

  /* --- COMPARISON --- */
  if (currentAction === "comparison") {
    const v2 = parseFloat(document.getElementById("toValue").value);

    if (isNaN(v1) || isNaN(v2)) {
      resultText = "Enter valid numbers";
    } else {
      const val1 = normalizeValue(v1, u1, currentType);
      const val2 = normalizeValue(v2, u2, currentType);

      if (val1 > val2)      resultText = `${v1} ${u1} is greater than ${v2} ${u2}`;
      else if (val1 < val2) resultText = `${v1} ${u1} is less than ${v2} ${u2}`;
      else                  resultText = "Both are equal";
    }
  }

  /* --- ARITHMETIC --- */
  if (currentAction === "arithmetic") {
    if (currentType === "temperature") {
      resultText = "Addition cannot be performed on temperature values";
    } else {
      const v2 = parseFloat(document.getElementById("toValue").value);

      if (isNaN(v1) || isNaN(v2)) {
        resultText = "Enter valid numbers";
      } else {
        const factors   = conversionFactors[currentType];
        const base1     = v1 * factors[u1];
        const base2     = v2 * factors[u2];
        const totalBase = base1 + base2;
        const result    = parseFloat((totalBase / factors[u1]).toFixed(4));
        resultText = `${v1} ${u1} + ${v2} ${u2} = ${result} ${u1}`;
      }
    }
  }

  /* --- CONVERSION --- */
  if (currentAction === "conversion") {
    if (isNaN(v1)) {
      document.getElementById("toValue").value = "";
      resultText = "Enter valid value";
    } else {
      const result = convertUnits(v1, u1, u2, currentType);
      document.getElementById("toValue").value = result;
      resultText = `${v1} ${u1} = ${result} ${u2}`;
    }
  }

  document.getElementById("result").innerText = resultText;
}