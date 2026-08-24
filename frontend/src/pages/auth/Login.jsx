import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { checkAuth } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();

    console.log("1. Login button clicked");
    console.log("2. Email:", email);

    try {
      console.log("3. Sending request...");

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      console.log("4. Response status:", response.status);

      const data = await response.json();

      console.log("5. Backend response:", data);

      if (data.success) {
        console.log("6. Login successful");

        alert("Login Successful");

        console.log("7. Checking authentication...");

        await checkAuth();

        console.log("8. Authentication checked");

        window.location.href = "/";
      } else {
        console.log("Login failed:", data.message);
        alert(data.message);
      }
    } catch (error) {
      console.log("❌ ERROR:", error);
      console.log("❌ ERROR MESSAGE:", error.message);

      alert("Server error: " + error.message);
    }
  };

  return (
    <div>
      <h1>HireHub Login</h1>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <br />
        <br />

        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <br />
        <br />

        <button type="submit">
          Login
        </button>
      </form>
    </div>
  );
}

export default Login;