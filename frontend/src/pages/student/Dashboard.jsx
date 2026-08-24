function Dashboard({ user }) {
  const handleLogout = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      const data = await response.json();

      console.log(data);

      if (data.success) {
        alert("Logged out successfully");

        window.location.href = "/";
      }
    } catch (error) {
      console.log(error);
      alert("Logout failed");
    }
  };

  return (
    <div>
      <h1>HireHub</h1>

      <h2>Job Seeker Dashboard</h2>

      <h3>Welcome, {user.name}</h3>

      <p>Email: {user.email}</p>

      <p>Role: {user.role}</p>

      <button onClick={handleLogout}>
        Logout
      </button>

      <hr />

      <h2>Find Your Dream Job</h2>

      <input
        type="text"
        placeholder="Search for jobs..."
      />

      <button>
        Search
      </button>

      <h2>Recommended Jobs</h2>

      <h3>Frontend Developer</h3>
      <p>Company: Tech Company</p>
      <p>Location: Remote</p>
      <button>View Job</button>

      <h3>Backend Developer</h3>
      <p>Company: Software Company</p>
      <p>Location: Chandigarh</p>
      <button>View Job</button>
    </div>
  );
}

export default Dashboard;