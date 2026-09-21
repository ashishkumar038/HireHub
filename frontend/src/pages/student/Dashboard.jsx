import { useEffect, useState } from "react";

function Dashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] =
    useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get all jobs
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

  // Get logged-in user's applications
  const fetchApplications = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/applications/my",
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      console.log("Applications response:", data);

      if (data.success) {
        setApplications(data.applications);
      } else {
        console.log(data.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setApplicationsLoading(false);
    }
  };

  // Load jobs and applications
  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  // Logout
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
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Logout failed");
    }
  };

  // Check whether current job is already applied
  const hasApplied = selectedJob
    ? applications.some(
        (application) =>
          application.job?._id === selectedJob._id
      )
    : false;

  // Apply for job
  const handleApply = async () => {
    if (!selectedJob) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/${selectedJob._id}/apply`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const data = await response.json();

      console.log("Apply response:", data);

      if (data.success) {
        alert("Application submitted successfully");

        await fetchApplications();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Server error");
    }
  };

  // Search jobs
  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase();

    return (
      job.title?.toLowerCase().includes(searchText) ||
      job.company?.toLowerCase().includes(searchText) ||
      job.location?.toLowerCase().includes(searchText) ||
      job.description?.toLowerCase().includes(searchText) ||
      job.skills?.some((skill) =>
        skill.toLowerCase().includes(searchText)
      )
    );
  });

  // Check application status step
  const isStepCompleted = (currentStatus, step) => {
    const statusOrder = [
      "applied",
      "shortlisted",
      "interview",
      "selected",
    ];

    const currentIndex =
      statusOrder.indexOf(currentStatus);

    const stepIndex = statusOrder.indexOf(step);

    return stepIndex <= currentIndex;
  };

  // Get readable status
  const getStatusLabel = (status) => {
    if (status === "applied") {
      return "Applied";
    }

    if (status === "shortlisted") {
      return "Shortlisted";
    }

    if (status === "interview") {
      return "Interview";
    }

    if (status === "selected") {
      return "Selected";
    }

    if (status === "rejected") {
      return "Rejected";
    }

    return status;
  };

  return (
    <div>
      {/* Header */}
      <h1>HireHub</h1>

      <h2>Job Seeker Dashboard</h2>

      <h3>Welcome, {user.name}</h3>

      <p>Email: {user.email}</p>

      <p>Role: {user.role}</p>

      <button onClick={handleLogout}>
        Logout
      </button>

      <hr />

      {/* Job Search */}
      <h2>Find Your Dream Job</h2>

      <input
        type="text"
        placeholder="Search by title, company, location or skill..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button>Search</button>

      <hr />

      {/* Available Jobs */}
      <h2>Available Jobs</h2>

      {loading && <p>Loading jobs...</p>}

      {error && <p>{error}</p>}

      {!loading &&
        !error &&
        filteredJobs.length === 0 && (
          <p>No jobs found.</p>
        )}

      {!loading &&
        !error &&
        filteredJobs.map((job) => (
          <div key={job._id}>
            <h3>{job.title}</h3>

            <p>
              <strong>Company:</strong>{" "}
              {job.company}
            </p>

            <p>
              <strong>Location:</strong>{" "}
              {job.location}
            </p>

            <p>
              <strong>Salary:</strong>{" "}
              {job.salary || "Not specified"}
            </p>

            <p>
              <strong>Skills:</strong>{" "}
              {job.skills?.join(", ")}
            </p>

            <button
              onClick={() => setSelectedJob(job)}
            >
              View Job
            </button>

            <hr />
          </div>
        ))}

      {/* Job Details */}
      {selectedJob && (
        <div>
          <h2>Job Details</h2>

          <h3>{selectedJob.title}</h3>

          <p>
            <strong>Company:</strong>{" "}
            {selectedJob.company}
          </p>

          <p>
            <strong>Location:</strong>{" "}
            {selectedJob.location}
          </p>

          <p>
            <strong>Salary:</strong>{" "}
            {selectedJob.salary || "Not specified"}
          </p>

          <p>
            <strong>Description:</strong>{" "}
            {selectedJob.description}
          </p>

          <p>
            <strong>Skills:</strong>{" "}
            {selectedJob.skills?.join(", ")}
          </p>

          {/* Apply Button */}
          {hasApplied ? (
            <button disabled>
              Already Applied ✓
            </button>
          ) : (
            <button onClick={handleApply}>
              Apply Now
            </button>
          )}

          <button
            onClick={() => setSelectedJob(null)}
          >
            Close
          </button>
        </div>
      )}

      <hr />

      {/* My Applications */}
      <h2>My Applications</h2>

      {applicationsLoading && (
        <p>Loading applications...</p>
      )}

      {!applicationsLoading &&
        applications.length === 0 && (
          <p>
            You have not applied for any jobs yet.
          </p>
        )}

      {!applicationsLoading &&
        applications.map((application) => (
          <div key={application._id}>
            <h3>
              {application.job?.title}
            </h3>

            <p>
              <strong>Company:</strong>{" "}
              {application.job?.company}
            </p>

            <p>
              <strong>Location:</strong>{" "}
              {application.job?.location}
            </p>

            {/* Application Status */}
            <h4>Application Status</h4>

            {application.status === "rejected" ? (
              <div>
                <p>✓ Applied</p>
                <p>✓ Application Reviewed</p>
                <p>✕ Rejected</p>
              </div>
            ) : (
              <div>
                <p>
                  {isStepCompleted(
                    application.status,
                    "applied"
                  )
                    ? "✓"
                    : "○"}{" "}
                  Applied
                </p>

                <p>
                  {isStepCompleted(
                    application.status,
                    "shortlisted"
                  )
                    ? "✓"
                    : "○"}{" "}
                  Shortlisted
                </p>

                <p>
                  {isStepCompleted(
                    application.status,
                    "interview"
                  )
                    ? "✓"
                    : "○"}{" "}
                  Interview
                </p>

                <p>
                  {isStepCompleted(
                    application.status,
                    "selected"
                  )
                    ? "✓"
                    : "○"}{" "}
                  Selected
                </p>
              </div>
            )}

            <p>
              <strong>Current Status:</strong>{" "}
              {getStatusLabel(application.status)}
            </p>

            <p>
              <strong>Applied On:</strong>{" "}
              {new Date(
                application.createdAt
              ).toLocaleDateString()}
            </p>

            <hr />
          </div>
        ))}
    </div>
  );
}

export default Dashboard;