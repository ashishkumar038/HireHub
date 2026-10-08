import { useEffect, useState } from "react";

function RecruiterDashboard({ user }) {
  const [showCreateJob, setShowCreateJob] = useState(false);

  const [jobs, setJobs] = useState([]);

  const [editingJob, setEditingJob] = useState(null);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [salary, setSalary] = useState("");
  const [skills, setSkills] = useState("");

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(true);

  // Applicants
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [applicantsLoading, setApplicantsLoading] =
    useState(false);

  // =========================
  // DAY 14 STATISTICS
  // =========================

  const [totalApplicants, setTotalApplicants] = useState(0);
  const [selectedCandidates, setSelectedCandidates] =
    useState(0);
  const [statsLoading, setStatsLoading] = useState(true);

  // =========================
  // GET RECRUITER'S JOBS
  // =========================

  const fetchJobs = async () => {
    try {
      setJobsLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/jobs"
      );

      const data = await response.json();

      console.log("Jobs response:", data);

      if (data.success) {
        const myJobs = data.jobs.filter(
          (job) =>
            String(job.createdBy?._id) ===
            String(user._id)
        );

        setJobs(myJobs);

        return myJobs;
      } else {
        setMessage(
          data.message || "Failed to load jobs"
        );

        return [];
      }
    } catch (error) {
      console.log(error);

      setMessage(
        "Server error while loading jobs"
      );

      return [];
    } finally {
      setJobsLoading(false);
    }
  };

  // =========================
  // GET RECRUITER STATISTICS
  // =========================

  const fetchStatistics = async (myJobs) => {
    try {
      setStatsLoading(true);

      let applicantsCount = 0;
      let selectedCount = 0;

      for (const job of myJobs) {
        const response = await fetch(
          `http://localhost:5000/api/applications/job/${job._id}`,
          {
            credentials: "include",
          }
        );

        const data = await response.json();

        if (data.success) {
          const jobApplications =
            data.applications || [];

          applicantsCount += jobApplications.length;

          selectedCount +=
            jobApplications.filter(
              (application) =>
                application.status === "selected"
            ).length;
        }
      }

      setTotalApplicants(applicantsCount);
      setSelectedCandidates(selectedCount);
    } catch (error) {
      console.log(error);
    } finally {
      setStatsLoading(false);
    }
  };

  // =========================
  // LOAD JOBS + STATISTICS
  // =========================

  useEffect(() => {
    const loadDashboard = async () => {
      if (!user?._id) {
        return;
      }

      const myJobs = await fetchJobs();

      await fetchStatistics(myJobs);
    };

    loadDashboard();
  }, [user?._id]);

  // =========================
  // CLEAR FORM
  // =========================

  const clearForm = () => {
    setTitle("");
    setCompany("");
    setLocation("");
    setDescription("");
    setSalary("");
    setSkills("");
  };

  // =========================
  // CREATE JOB
  // =========================

  const handleCreateJob = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/jobs",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "include",

          body: JSON.stringify({
            title,
            company,
            location,
            description,
            salary,

            skills: skills
              .split(",")
              .map((skill) => skill.trim())
              .filter((skill) => skill !== ""),
          }),
        }
      );

      const data = await response.json();

      console.log(
        "Create job response:",
        data
      );

      if (data.success) {
        setMessage(
          "Job created successfully"
        );

        clearForm();

        setShowCreateJob(false);

        const myJobs = await fetchJobs();

        await fetchStatistics(myJobs);
      } else {
        setMessage(
          data.message ||
            "Failed to create job"
        );
      }
    } catch (error) {
      console.log(error);

      setMessage(
        "Server error while creating job"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // START EDITING
  // =========================

  const handleEditClick = (job) => {
    setEditingJob(job);

    setTitle(job.title || "");
    setCompany(job.company || "");
    setLocation(job.location || "");
    setDescription(job.description || "");
    setSalary(job.salary || "");

    setSkills(
      job.skills?.join(", ") || ""
    );

    setShowCreateJob(false);
    setMessage("");
  };

  // =========================
  // UPDATE JOB
  // =========================

  const handleUpdateJob = async (e) => {
    e.preventDefault();

    if (!editingJob) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/jobs/${editingJob._id}`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "include",

          body: JSON.stringify({
            title,
            company,
            location,
            description,
            salary,

            skills: skills
              .split(",")
              .map((skill) => skill.trim())
              .filter((skill) => skill !== ""),
          }),
        }
      );

      const data = await response.json();

      console.log(
        "Update job response:",
        data
      );

      if (data.success) {
        setMessage(
          "Job updated successfully"
        );

        clearForm();

        setEditingJob(null);

        const myJobs = await fetchJobs();

        await fetchStatistics(myJobs);
      } else {
        setMessage(
          data.message ||
            "Failed to update job"
        );
      }
    } catch (error) {
      console.log(error);

      setMessage(
        "Server error while updating job"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // DELETE JOB
  // =========================

  const handleDeleteJob = async (jobId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/jobs/${jobId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      console.log(
        "Delete job response:",
        data
      );

      if (data.success) {
        setMessage(
          "Job deleted successfully"
        );

        if (
          selectedJob?._id === jobId
        ) {
          setSelectedJob(null);
          setApplicants([]);
        }

        const myJobs = await fetchJobs();

        await fetchStatistics(myJobs);
      } else {
        setMessage(
          data.message ||
            "Failed to delete job"
        );
      }
    } catch (error) {
      console.log(error);

      setMessage(
        "Server error while deleting job"
      );
    }
  };

  // =========================
  // VIEW APPLICANTS
  // =========================

  const handleViewApplicants = async (
    job
  ) => {
    setSelectedJob(job);

    setApplicants([]);

    setApplicantsLoading(true);

    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/job/${job._id}`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      console.log(
        "Applicants response:",
        data
      );

      if (data.success) {
        setApplicants(
          data.applications || []
        );
      } else {
        setMessage(
          data.message ||
            "Failed to load applicants"
        );
      }
    } catch (error) {
      console.log(error);

      setMessage(
        "Server error while loading applicants"
      );
    } finally {
      setApplicantsLoading(false);
    }
  };

  // =========================
  // UPDATE APPLICATION STATUS
  // =========================

  const handleUpdateApplicationStatus = async (
    applicationId,
    status
  ) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}/status`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "include",

          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await response.json();

      console.log(
        "Update application status:",
        data
      );

      if (data.success) {
        setMessage(
          "Application status updated successfully"
        );

        // Refresh applicants
        if (selectedJob) {
          await handleViewApplicants(
            selectedJob
          );
        }

        // Refresh dashboard statistics
        const myJobs = await fetchJobs();

        await fetchStatistics(myJobs);
      } else {
        setMessage(
          data.message ||
            "Failed to update application status"
        );
      }
    } catch (error) {
      console.log(error);

      setMessage(
        "Server error while updating application status"
      );
    }
  };

  // =========================
  // CLOSE APPLICANTS
  // =========================

  const handleCloseApplicants = () => {
    setSelectedJob(null);
    setApplicants([]);
    setApplicantsLoading(false);
  };

  // =========================
  // LOGOUT
  // =========================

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
        alert(
          "Logged out successfully"
        );

        window.location.href = "/";
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);

      alert("Logout failed");
    }
  };

  return (
    <div>
      {/* =========================
          HEADER
      ========================= */}

      <h1>HireHub</h1>

      <h2>Recruiter Dashboard</h2>

      <h3>
        Welcome, {user.name}
      </h3>

      <p>
        Email: {user.email}
      </p>

      <p>
        Role: {user.role}
      </p>

      <button onClick={handleLogout}>
        Logout
      </button>

      <hr />

      {/* =========================
          DAY 14 STATISTICS
      ========================= */}

      <h2>Dashboard Overview</h2>

      {statsLoading ? (
        <p>Loading statistics...</p>
      ) : (
        <div>
          <div>
            <h3>Total Jobs</h3>
            <p>{jobs.length}</p>
          </div>

          <div>
            <h3>Total Applicants</h3>
            <p>{totalApplicants}</p>
          </div>

          <div>
            <h3>Selected Candidates</h3>
            <p>{selectedCandidates}</p>
          </div>
        </div>
      )}

      <hr />

      {/* =========================
          MANAGE JOBS
      ========================= */}

      <h2>Manage Jobs</h2>

      {!editingJob && (
        <button
          onClick={() => {
            setShowCreateJob(
              !showCreateJob
            );

            setMessage("");
          }}
        >
          {showCreateJob
            ? "Close"
            : "Create New Job"}
        </button>
      )}

      {/* Message */}

      {message && (
        <p>{message}</p>
      )}

      {/* =========================
          CREATE JOB
      ========================= */}

      {showCreateJob &&
        !editingJob && (
          <div>
            <h2>Create New Job</h2>

            <form
              onSubmit={
                handleCreateJob
              }
            >
              <input
                type="text"
                placeholder="Job title"
                value={title}
                onChange={(e) =>
                  setTitle(
                    e.target.value
                  )
                }
                required
              />

              <br />
              <br />

              <input
                type="text"
                placeholder="Company"
                value={company}
                onChange={(e) =>
                  setCompany(
                    e.target.value
                  )
                }
                required
              />

              <br />
              <br />

              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) =>
                  setLocation(
                    e.target.value
                  )
                }
                required
              />

              <br />
              <br />

              <textarea
                placeholder="Job description"
                value={description}
                onChange={(e) =>
                  setDescription(
                    e.target.value
                  )
                }
                required
              />

              <br />
              <br />

              <input
                type="text"
                placeholder="Salary e.g. ₹8 LPA"
                value={salary}
                onChange={(e) =>
                  setSalary(
                    e.target.value
                  )
                }
              />

              <br />
              <br />

              <input
                type="text"
                placeholder="Skills e.g. React, JavaScript, CSS"
                value={skills}
                onChange={(e) =>
                  setSkills(
                    e.target.value
                  )
                }
                required
              />

              <br />
              <br />

              <button
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Creating..."
                  : "Create Job"}
              </button>
            </form>
          </div>
        )}

      {/* =========================
          EDIT JOB
      ========================= */}

      {editingJob && (
        <div>
          <h2>Edit Job</h2>

          <form
            onSubmit={
              handleUpdateJob
            }
          >
            <input
              type="text"
              placeholder="Job title"
              value={title}
              onChange={(e) =>
                setTitle(
                  e.target.value
                )
              }
              required
            />

            <br />
            <br />

            <input
              type="text"
              placeholder="Company"
              value={company}
              onChange={(e) =>
                setCompany(
                  e.target.value
                )
              }
              required
            />

            <br />
            <br />

            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) =>
                setLocation(
                  e.target.value
                )
              }
              required
            />

            <br />
            <br />

            <textarea
              placeholder="Job description"
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value
                )
              }
              required
            />

            <br />
            <br />

            <input
              type="text"
              placeholder="Salary"
              value={salary}
              onChange={(e) =>
                setSalary(
                  e.target.value
                )
              }
            />

            <br />
            <br />

            <input
              type="text"
              placeholder="Skills"
              value={skills}
              onChange={(e) =>
                setSkills(
                  e.target.value
                )
              }
              required
            />

            <br />
            <br />

            <button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Updating..."
                : "Update Job"}
            </button>

            <button
              type="button"
              onClick={() => {
                clearForm();
                setEditingJob(null);
                setMessage("");
              }}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <hr />

      {/* =========================
          MY POSTED JOBS
      ========================= */}

      <h2>My Posted Jobs</h2>

      {jobsLoading && (
        <p>
          Loading your jobs...
        </p>
      )}

      {!jobsLoading &&
        jobs.length === 0 && (
          <p>
            You have not posted
            any jobs yet.
          </p>
        )}

      {!jobsLoading &&
        jobs.map((job) => (
          <div key={job._id}>
            <h3>
              {job.title}
            </h3>

            <p>
              <strong>
                Company:
              </strong>{" "}
              {job.company}
            </p>

            <p>
              <strong>
                Location:
              </strong>{" "}
              {job.location}
            </p>

            <p>
              <strong>
                Salary:
              </strong>{" "}
              {job.salary ||
                "Not specified"}
            </p>

            <p>
              <strong>
                Description:
              </strong>{" "}
              {job.description}
            </p>

            <p>
              <strong>
                Skills:
              </strong>{" "}
              {job.skills?.join(
                ", "
              )}
            </p>

            <p>
              <strong>
                Posted:
              </strong>{" "}
              {new Date(
                job.createdAt
              ).toLocaleDateString()}
            </p>

            {/* Edit */}

            <button
              onClick={() =>
                handleEditClick(
                  job
                )
              }
            >
              Edit
            </button>

            {/* Delete */}

            <button
              onClick={() =>
                handleDeleteJob(
                  job._id
                )
              }
            >
              Delete
            </button>

            {/* View Applicants */}

            <button
              onClick={() =>
                handleViewApplicants(
                  job
                )
              }
            >
              View Applicants
            </button>

            <hr />
          </div>
        ))}

      {/* =========================
          APPLICANTS
      ========================= */}

      {selectedJob && (
        <div>
          <hr />

          <h2>Applicants</h2>

          <h3>
            {selectedJob.title}
          </h3>

          <p>
            <strong>
              Company:
            </strong>{" "}
            {selectedJob.company}
          </p>

          <button
            onClick={
              handleCloseApplicants
            }
          >
            Close
          </button>

          <hr />

          {applicantsLoading && (
            <p>
              Loading applicants...
            </p>
          )}

          {!applicantsLoading &&
            applicants.length === 0 && (
              <p>
                No applicants yet.
              </p>
            )}

          {!applicantsLoading &&
            applicants.length > 0 &&
            applicants.map(
              (application) => (
                <div
                  key={
                    application._id
                  }
                >
                  <h3>
                    {application
                      .applicant
                      ?.name ||
                      "Unknown Applicant"}
                  </h3>

                  <p>
                    <strong>
                      Email:
                    </strong>{" "}
                    {application
                      .applicant
                      ?.email ||
                      "Not available"}
                  </p>

                  <p>
  <strong>Role:</strong>{" "}
  {application.applicant?.role || "jobseeker"}
</p>

<p>
  <strong>Education:</strong>{" "}
  {application.applicant?.education ||
    "Not provided"}
</p>

<p>
  <strong>Skills:</strong>{" "}
  {application.applicant?.skills?.length > 0
    ? application.applicant.skills.join(", ")
    : "No skills added"}
</p>

<p>
  <strong>Resume:</strong>{" "}

  {application.applicant?.resume ? (
    <>
      <a
        href={`http://localhost:5000${application.applicant.resume}`}
        target="_blank"
        rel="noreferrer"
      >
        View Resume
      </a>

      {" | "}

      <a
        href={`http://localhost:5000${application.applicant.resume}`}
        download
      >
        Download Resume
      </a>
    </>
  ) : (
    "No resume uploaded"
  )}
</p>

                  <p>
                    <strong>
                      Status:
                    </strong>{" "}
                    {
                      application.status
                    }
                  </p>

                  <p>
                    <strong>
                      Applied On:
                    </strong>{" "}
                    {new Date(
                      application.createdAt
                    ).toLocaleDateString()}
                  </p>

                  {/* Status Buttons */}

                  <button
                    onClick={() =>
                      handleUpdateApplicationStatus(
                        application._id,
                        "shortlisted"
                      )
                    }
                  >
                    Shortlist
                  </button>

                  <button
                    onClick={() =>
                      handleUpdateApplicationStatus(
                        application._id,
                        "interview"
                      )
                    }
                  >
                    Interview
                  </button>

                  <button
                    onClick={() =>
                      handleUpdateApplicationStatus(
                        application._id,
                        "selected"
                      )
                    }
                  >
                    Select
                  </button>

                  <button
                    onClick={() =>
                      handleUpdateApplicationStatus(
                        application._id,
                        "rejected"
                      )
                    }
                  >
                    Reject
                  </button>

                  <hr />
                </div>
              )
            )}
        </div>
      )}
    </div>
  );
}

export default RecruiterDashboard;