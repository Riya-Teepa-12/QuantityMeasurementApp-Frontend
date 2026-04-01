import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/style.css";

const API = "http://localhost:8080/auth";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({});
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showSignupPass, setShowSignupPass] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleGoogleLogin = (e) => {
    e.preventDefault();
    console.log("Redirecting to Google OAuth...");
    window.location.href = "http://localhost:8080/oauth2/authorization/google";
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.signupPassword,
        }),
      });

      const data = await res.text();

      if (res.ok) {
        alert(data);
        setIsLogin(true);
      } else {
        alert(data || "Signup Failed ❌");
      }
    } catch (error) {
      console.error(error);
      alert("Server Error ❌");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API}/signin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.loginEmail,
          password: form.loginPassword,
        }),
      });

      const token = await res.text();

      if (res.ok) {
        localStorage.setItem("token", token);

        alert("Login Successful ✅");

        // ✅ NO reload
        navigate("/dashboard");
      } else {
        alert("Invalid Credentials ❌");
      }
    } catch (error) {
      console.error(error);
      alert("Server Error ❌");
    }
  };

  return (
    <div className="login-container">

      <div className="left-panel">
        <img src="https://img.icons8.com/?size=100&id=GKq5z6VHGC3o&format=png&color=000000" />
        <h2>QuantityMeasurement App</h2>
      </div>

      <div className="right-panel">

        <div className="tabs">
          <span
            className={isLogin ? "active" : ""}
            onClick={() => setIsLogin(true)}
          >
            LOGIN
          </span>

          <span
            className={!isLogin ? "active" : ""}
            onClick={() => setIsLogin(false)}
          >
            SIGNUP
          </span>
        </div>

        {isLogin ? (
          <form onSubmit={handleLogin} className="activeForm">

            <label>Email Id</label>
            <input type="email" id="loginEmail" required onChange={handleChange} />

            <label>Password</label>
            <div className="password-box">
              <input
                type={showLoginPass ? "text" : "password"}
                id="loginPassword"
                required
                onChange={handleChange}
              />
              <i
                className={`fa ${showLoginPass ? "fa-eye" : "fa-eye-slash"} toggle-eye`}
                onClick={() => setShowLoginPass(!showLoginPass)}
              ></i>
            </div>

            <button type="submit">Login</button>
            <button type="button" onClick={handleGoogleLogin}>
              Continue with Google
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="activeForm">

            <label>Full Name</label>
            <input type="text" id="name" required onChange={handleChange} />

            <label>Email Id</label>
            <input type="email" id="email" required onChange={handleChange} />

            <label>Password</label>
            <div className="password-box">
              <input
                type={showSignupPass ? "text" : "password"}
                id="signupPassword"
                required
                onChange={handleChange}
              />
              <i
                className={`fa ${showSignupPass ? "fa-eye" : "fa-eye-slash"} toggle-eye`}
                onClick={() => setShowSignupPass(!showSignupPass)}
              ></i>
            </div>

            <label>Mobile Number</label>
            <input type="text" id="mobile" required onChange={handleChange} />

            <button type="submit">Signup</button>
            <button type="button" onClick={handleGoogleLogin}>
              Continue with Google
            </button>
          </form>
        )}

      </div>
    </div>
  );
}