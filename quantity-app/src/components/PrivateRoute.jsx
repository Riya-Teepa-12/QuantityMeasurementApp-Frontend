import { Navigate, useLocation } from "react-router-dom";

export default function PrivateRoute({ children }) {
  const location = useLocation();

  // 🔥 get token from URL FIRST
  const params = new URLSearchParams(location.search);
  const tokenFromUrl = params.get("token");
  console.log("route");
  console.log(tokenFromUrl);
  
  

  if (tokenFromUrl) {
    localStorage.setItem("token", tokenFromUrl);

    // remove token from URL
    window.history.replaceState({}, document.title, "/dashboard");

    return children;
  }

  // 🔥 fallback to localStorage
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}