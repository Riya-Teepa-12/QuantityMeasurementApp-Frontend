const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

/* TAB SWITCH */
loginTab.onclick = () => {
  loginTab.classList.add("active");
  signupTab.classList.remove("active");
  loginForm.classList.add("active");
  signupForm.classList.remove("active");
};

signupTab.onclick = () => {
  signupTab.classList.add("active");
  loginTab.classList.remove("active");
  signupForm.classList.add("active");
  loginForm.classList.remove("active");
};

/* PASSWORD TOGGLE */
document.querySelectorAll(".eye").forEach((eye) => {
  eye.addEventListener("click", () => {
    const input = eye.previousElementSibling;
    input.type = input.type === "password" ? "text" : "password";
  });
});

/* JSON SERVER URL */
const BASE_URL = "http://localhost:3000/users";

/* SIGNUP */
async function signup() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const mobile = document.getElementById("mobile").value.trim();

  if (!name || !email || !password || !mobile) {
    alert("Please fill all fields");
    return;
  }

  try {
    const res = await fetch(BASE_URL);
    const users = await res.json();

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      alert("User already exists!");
      return;
    }
    window.onload = () => {
  document.getElementById("loginForm").reset();
   document.getElementById("signupForm").reset();

};

    await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, mobile })
    });

    alert("Signup Successful ✅");

    // clear form
   
    // switch to login tab
    loginTab.click();

  } catch (error) {
    console.error(error);
    alert("Server error! Make sure JSON Server is running.");
  }
}


/* LOGIN */
async function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    alert("Enter email and password");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/users");
    const users = await res.json();

    const user = users.find(
      u => u.email === email && u.password === password
    );

    if (user) {
      localStorage.setItem("user", JSON.stringify(user));

      // 🔥 REDIRECT TO DASHBOARD
      window.location.href = "dashboard.html";

    } else {
      alert("Invalid Credentials ❌");
    }

  } catch (err) {
    alert("Server error");
  }
}

/* ─────────────────────────────────────────
   GOOGLE AUTH
───────────────────────────────────────── */

// Decode JWT token
function parseJwt(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
  return JSON.parse(jsonPayload);
}

// Handle Google Login
function handleCredentialResponse(response) {
  const data = parseJwt(response.credential);

  const user = {
    name: data.name,
    email: data.email,
    picture: data.picture,
    loginType: "google"
  };

  localStorage.setItem("user", JSON.stringify(user));

  alert("Google Login Successful ✅");

  window.location.href = "dashboard.html";
}