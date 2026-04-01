import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

const API = "http://localhost:8080/api/v1/quantities";
const token = localStorage.getItem("token");
// ✅ CORRECT UNITS (MATCH BACKEND ENUMS)

const units = {
  length: ["FEET", "INCHES", "YARDS", "CENTIMETERS"],
  weight: ["KILOGRAM", "GRAM", "POUND"],
  volume: ["LITRE", "MILLILITRE", "GALLON"],
  temperature: ["CELSIUS", "FAHRENHEIT", "KELVIN"],
};

// ✅ MEASUREMENT TYPE MAP
const typeMap = {
  length: "LengthUnit",
  weight: "WeightUnit",
  volume: "VolumeUnit",
  temperature: "TemperatureUnit",
};

const typeIcons = {
  length: "fa-ruler",
  weight: "fa-scale-balanced",
  volume: "fa-bottle-water",
  temperature: "fa-thermometer",
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [type, setType] = useState("length");
  const [action, setAction] = useState("comparison");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(1);
  const [fromUnit, setFromUnit] = useState("FEET");
  const [toUnit, setToUnit] = useState("INCHES");
  const [result, setResult] = useState("");

  const getUnits = () => units[type];
    
  
  // ✅ RESET WHEN TYPE CHANGES
  useEffect(() => {
    const u = getUnits();
    setFromUnit(u[0]);
    setToUnit(u[1] || u[0]);
    setFrom(1);
    setTo(1);
  }, [type]);

  // 🔥 MAIN API FUNCTION
  const calculate = async () => {
    try {
      const payload = {
        thisQuantityDTO: {
          value: parseFloat(from),
          unit: fromUnit,
          measurementType: typeMap[type],
        },
        thatQuantityDTO: {
          value: parseFloat(to),
          unit: toUnit,
          measurementType: typeMap[type],
        },
      };

      let endpoint = "";
      if (action === "comparison") endpoint = "/compare";
      if (action === "conversion") endpoint = "/convert";
      if (action === "arithmetic") endpoint = "/add";

      const res = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        console.error(err);
        setResult(err.message || "Error ❌");
        return;
      }

      const data = await res.json();

      // ✅ HANDLE RESPONSE
     if (action === "comparison") {

  // Step 1: check equality
  if (data.resultString === "true") {
    setResult(`${from} ${fromUnit} is equal to ${to} ${toUnit}`);
    return;
  }

  // Step 2: convert "to" value into "fromUnit"
  const convertPayload = {
    thisQuantityDTO: {
      value: parseFloat(to),
      unit: toUnit,
      measurementType: typeMap[type],
    },
    thatQuantityDTO: {
      value: parseFloat(to), 
      unit: fromUnit,
      measurementType: typeMap[type],
    },
  };

  const res2 = await fetch(`${API}/convert`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(convertPayload),
  });

  const convertedData = await res2.json();

  const convertedTo = convertedData.resultValue;

  // Step 3: compare properly
  if (parseFloat(from) > convertedTo) {
    setResult(`${from} ${fromUnit} is greater than ${to} ${toUnit}`);
  } else {
    setResult(`${from} ${fromUnit} is less than ${to} ${toUnit}`);
  }
}


     if (action === "conversion") {
  setTo(data.resultValue); 
  setResult(
    `${from} ${fromUnit} = ${data.resultValue} ${toUnit}`
  );
}

      if (action === "arithmetic") {
        setResult(
  `${from} ${fromUnit} + ${to} ${toUnit} = ${data.resultValue} ${fromUnit}`
);
      }

    } catch (err) {
      console.error(err);
      setResult("Server error ❌");
    }
  };

  // AUTO CALL
  useEffect(() => {
    calculate();
  }, [from, to, fromUnit, toUnit, action, type]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <>
      <header className="header">
        <h2>Welcome To Quantity Measurement</h2>
        <button className="logout" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="wrapper">
        <div className="dashboard-container">

          <p className="section-title">CHOOSE TYPE</p>

          <div className="type-row">
            {["length", "weight", "temperature", "volume"].map((t) => (
              <div
                key={t}
                className={`type-card ${type === t ? "active" : ""}`}
                onClick={() => setType(t)}
              >
                <i className={`fas ${typeIcons[t]}`}></i>
                <span>{t}</span>
              </div>
            ))}
          </div>

          <p className="section-title">CHOOSE ACTION</p>

          <div className="action-row">
            {["comparison", "conversion", "arithmetic"].map((a) => (
              <button
                key={a}
                className={action === a ? "active" : ""}
                onClick={() => setAction(a)}
              >
                {a}
              </button>
            ))}
          </div>

          <div className="input-row">
            <div className="input-box">
              <label>FROM</label>
              <input
                type="number"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
              >
                {getUnits().map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>

            <div className="input-box">
              <label>TO</label>
              <input
                type="number"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                 readOnly={action === "conversion"}
              />
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
              >
                {getUnits().map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="result">{result}</div>

        </div>
      </main>
    </>
  );
}