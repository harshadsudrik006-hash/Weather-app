import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
  try {
    const res = await API.post("/auth/login", {
      email: username,
      password: password,
    });

    // Save token
    localStorage.setItem("token", res.data.token);

    // Save user
    localStorage.setItem("user", JSON.stringify(res.data.user));

    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("userId", res.data.user._id);

    alert("Login successful ");

    navigate("/weather");

  } catch (err) {
    alert(err.response?.data?.message || "Login failed");
  }
};



  return (
    <div className="app">
      <h2>Login</h2>

      <input
        placeholder="Username"
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>Login</button>

      <p onClick={() => navigate("/register")}>
        Don't have an account? Register
      </p>
    </div>
  );
}

export default Login;
    