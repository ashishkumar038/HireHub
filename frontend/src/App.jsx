import { useState } from "react";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import { useAuth } from "./context/AuthContext";

import Dashboard from "./pages/student/Dashboard";
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";

import "./App.css";

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const { user, loading } = useAuth();

  // Loading
  if (loading) {
    return <h2>Loading...</h2>;
  }

  // Login Page
  if (showLogin) {
    return (
      <div>
        <Login />

        <button onClick={() => setShowLogin(false)}>
          Back to Home
        </button>
      </div>
    );
  }

  // Register Page
  if (showRegister) {
    return (
      <div>
        <Register />

        <button onClick={() => setShowRegister(false)}>
          Back to Home
        </button>
      </div>
    );
  }

  // Logged-out Home Page
  if (!user) {
    return (
      <div>
        <h1>HireHub</h1>

        <button onClick={() => setShowLogin(true)}>
          Login
        </button>

        <button onClick={() => setShowRegister(true)}>
          Register
        </button>

        <h2>Find Your Dream Job</h2>

        <p>
          HireHub connects job seekers with recruiters
          in one simple platform.
        </p>

        <button onClick={() => setShowLogin(true)}>
          Find Jobs
        </button>
      </div>
    );
  }

  // Recruiter Dashboard
  if (user.role === "recruiter") {
    return <RecruiterDashboard user={user} />;
  }

  // Student Dashboard
  return <Dashboard user={user} />;
}

export default App;