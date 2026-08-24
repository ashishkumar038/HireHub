import { useEffect, useState } from "react";

function Dashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchJobs = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/jobs"
      );

      const data = await response.json();

      console.log("Jobs response:", data);

      if (data.success) {
        setJobs(data.jobs);
      } else {
        setError(data.message || "Failed to load jobs");
      }
    } catch (error) {
      console.log(error);
      setError("Server error while loading jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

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

      <hr />

      <h2>Available Jobs</h2>

      {loading && <p>Loading jobs...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && jobs.length === 0 && (
        <p>No jobs available.</p>
      )}

      {!loading &&
        !error &&
        jobs.map((job) => (
          <div key={job._id}>
            <h3>{job.title}</h3>

            <p>
              <strong>Company:</strong> {job.company}
            </p>

            <p>
              <strong>Location:</strong> {job.location}
            </p>

            <p>
              <strong>Salary:</strong>{" "}
              {job.salary || "Not specified"}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {job.description}
            </p>

            <p>
              <strong>Skills:</strong>{" "}
              {job.skills?.join(", ")}
            </p>

            <button>
              View Job
            </button>

            <hr />
          </div>
        ))}
    </div>
  );
}

export default Dashboard;