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

  // =========================
  // DAY 15 - PROFILE
  // =========================

  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState("");

  const [profileLoading, setProfileLoading] =
    useState(true);

  const [profileSaving, setProfileSaving] =
    useState(false);

  const [profileMessage, setProfileMessage] =
    useState("");

  // =========================
  // DAY 16 - RESUME
  // =========================

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeLoading, setResumeLoading] =
    useState(false);
  const [resumeMessage, setResumeMessage] =
    useState("");

  // =========================
  // GET ALL JOBS
  // =========================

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
        setError(
          data.message || "Failed to load jobs"
        );
      }
    } catch (error) {
      console.log(error);

      setError(
        "Server error while loading jobs"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GET MY APPLICATIONS
  // =========================

  const fetchApplications = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/applications/my",
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      console.log(
        "Applications response:",
        data
      );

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

  // =========================
  // DAY 15 - GET PROFILE
  // =========================

  const fetchProfile = async () => {
    try {
      setProfileLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/users/profile",
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      console.log(
        "Profile response:",
        data
      );

      if (data.success) {
        setEducation(
          data.user.education || ""
        );

        setSkills(
          data.user.skills?.join(", ") || ""
        );

        // Resume
        setResumeUrl(
          data.user.resume || ""
        );
      } else {
        setProfileMessage(
          data.message ||
            "Failed to load profile"
        );
      }
    } catch (error) {
      console.log(error);

      setProfileMessage(
        "Server error while loading profile"
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // =========================
  // LOAD DATA
  // =========================

  useEffect(() => {
    fetchJobs();
    fetchApplications();
    fetchProfile();
  }, []);

  // =========================
  // DAY 15 - SAVE PROFILE
  // =========================

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    setProfileSaving(true);
    setProfileMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/users/profile",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "include",

          body: JSON.stringify({
            education,

            skills: skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(
                (skill) => skill !== ""
              ),
          }),
        }
      );

      const data = await response.json();

      console.log(
        "Update profile response:",
        data
      );

      if (data.success) {
        setProfileMessage(
          "Profile updated successfully"
        );

        setSkills(
          data.user.skills?.join(", ") || ""
        );

        setEducation(
          data.user.education || ""
        );
      } else {
        setProfileMessage(
          data.message ||
            "Failed to update profile"
        );
      }
    } catch (error) {
      console.log(error);

      setProfileMessage(
        "Server error while updating profile"
      );
    } finally {
      setProfileSaving(false);
    }
  };

  // =========================
  // DAY 16 - UPLOAD RESUME
  // =========================

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      setResumeMessage(
        "Please select a PDF resume"
      );
      return;
    }

    // Frontend validation
    if (resumeFile.type !== "application/pdf") {
      setResumeMessage(
        "Only PDF files are allowed"
      );
      return;
    }

    // 5 MB limit
    if (resumeFile.size > 5 * 1024 * 1024) {
      setResumeMessage(
        "Resume must be smaller than 5 MB"
      );
      return;
    }

    setResumeLoading(true);
    setResumeMessage("");

    try {
      const formData = new FormData();

      formData.append(
        "resume",
        resumeFile
      );

      const response = await fetch(
        "http://localhost:5000/api/users/profile/resume",
        {
          method: "POST",

          credentials: "include",

          body: formData,
        }
      );

      const data = await response.json();

      console.log(
        "Resume upload response:",
        data
      );

      if (data.success) {
        setResumeMessage(
          "Resume uploaded successfully"
        );

        setResumeUrl(
          data.resume || ""
        );

        setResumeFile(null);

        // Clear file input
        const fileInput =
          document.getElementById(
            "resumeInput"
          );

        if (fileInput) {
          fileInput.value = "";
        }
      } else {
        setResumeMessage(
          data.message ||
            "Resume upload failed"
        );
      }
    } catch (error) {
      console.log(error);

      setResumeMessage(
        "Server error while uploading resume"
      );
    } finally {
      setResumeLoading(false);
    }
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

  // =========================
  // CHECK ALREADY APPLIED
  // =========================

  const hasApplied = selectedJob
    ? applications.some(
        (application) =>
          application.job?._id ===
          selectedJob._id
      )
    : false;

  // =========================
  // APPLY FOR JOB
  // =========================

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

      console.log(
        "Apply response:",
        data
      );

      if (data.success) {
        alert(
          "Application submitted successfully"
        );

        await fetchApplications();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);

      alert("Server error");
    }
  };

  // =========================
  // SEARCH JOBS
  // =========================

  const filteredJobs = jobs.filter((job) => {
    const searchText =
      search.toLowerCase();

    return (
      job.title
        ?.toLowerCase()
        .includes(searchText) ||
      job.company
        ?.toLowerCase()
        .includes(searchText) ||
      job.location
        ?.toLowerCase()
        .includes(searchText) ||
      job.description
        ?.toLowerCase()
        .includes(searchText) ||
      job.skills?.some((skill) =>
        skill
          .toLowerCase()
          .includes(searchText)
      )
    );
  });

  // =========================
  // APPLICATION STATUS
  // =========================

  const isStepCompleted = (
    currentStatus,
    step
  ) => {
    const statusOrder = [
      "applied",
      "shortlisted",
      "interview",
      "selected",
    ];

    const currentIndex =
      statusOrder.indexOf(
        currentStatus
      );

    const stepIndex =
      statusOrder.indexOf(step);

    return stepIndex <= currentIndex;
  };

  // =========================
  // STATUS LABEL
  // =========================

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
      {/* =========================
          HEADER
      ========================= */}

      <h1>HireHub</h1>

      <h2>Job Seeker Dashboard</h2>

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
          DAY 15 - MY PROFILE
      ========================= */}

      <h2>My Profile</h2>

      {profileLoading ? (
        <p>Loading profile...</p>
      ) : (
        <form
          onSubmit={handleSaveProfile}
        >
          <p>
            <strong>Name:</strong>{" "}
            {user.name}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {user.email}
          </p>

          <label>
            <strong>
              Education:
            </strong>
          </label>

          <br />

          <input
            type="text"
            placeholder="e.g. B.E. Computer Science"
            value={education}
            onChange={(e) =>
              setEducation(
                e.target.value
              )
            }
          />

          <br />
          <br />

          <label>
            <strong>
              Skills:
            </strong>
          </label>

          <br />

          <input
            type="text"
            placeholder="e.g. Java, React, Node.js, MongoDB"
            value={skills}
            onChange={(e) =>
              setSkills(
                e.target.value
              )
            }
          />

          <br />
          <br />

          <button
            type="submit"
            disabled={profileSaving}
          >
            {profileSaving
              ? "Saving..."
              : "Save Profile"}
          </button>

          {profileMessage && (
            <p>
              {profileMessage}
            </p>
          )}
        </form>
      )}

      {/* =========================
          DAY 16 - RESUME
      ========================= */}

      <hr />

      <h2>My Resume</h2>

      <p>
        Upload your resume in PDF format.
      </p>

      <input
        id="resumeInput"
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => {
          const file =
            e.target.files?.[0] || null;

          setResumeFile(file);
          setResumeMessage("");
        }}
      />

      <br />
      <br />

      <button
        type="button"
        onClick={handleResumeUpload}
        disabled={resumeLoading}
      >
        {resumeLoading
          ? "Uploading..."
          : "Upload Resume"}
      </button>

      {resumeMessage && (
        <p>
          {resumeMessage}
        </p>
      )}

      {resumeUrl && (
        <p>
          <strong>
            Current Resume:
          </strong>{" "}

          <a
            href={`http://localhost:5000${resumeUrl}`}
            target="_blank"
            rel="noreferrer"
          >
            View Resume
          </a>
        </p>
      )}

      <hr />

      {/* =========================
          JOB SEARCH
      ========================= */}

      <h2>Find Your Dream Job</h2>

      <input
        type="text"
        placeholder="Search by title, company, location or skill..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      <button>Search</button>

      <hr />

      {/* =========================
          AVAILABLE JOBS
      ========================= */}

      <h2>Available Jobs</h2>

      {loading && (
        <p>Loading jobs...</p>
      )}

      {error && (
        <p>{error}</p>
      )}

      {!loading &&
        !error &&
        filteredJobs.length === 0 && (
          <p>No jobs found.</p>
        )}

      {!loading &&
        !error &&
        filteredJobs.map((job) => (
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
                Skills:
              </strong>{" "}
              {job.skills?.join(
                ", "
              )}
            </p>

            <button
              onClick={() =>
                setSelectedJob(job)
              }
            >
              View Job
            </button>

            <hr />
          </div>
        ))}

      {/* =========================
          JOB DETAILS
      ========================= */}

      {selectedJob && (
        <div>
          <h2>Job Details</h2>

          <h3>
            {selectedJob.title}
          </h3>

          <p>
            <strong>
              Company:
            </strong>{" "}
            {selectedJob.company}
          </p>

          <p>
            <strong>
              Location:
            </strong>{" "}
            {selectedJob.location}
          </p>

          <p>
            <strong>
              Salary:
            </strong>{" "}
            {selectedJob.salary ||
              "Not specified"}
          </p>

          <p>
            <strong>
              Description:
            </strong>{" "}
            {selectedJob.description}
          </p>

          <p>
            <strong>
              Skills:
            </strong>{" "}
            {selectedJob.skills?.join(
              ", "
            )}
          </p>

          {/* Apply Button */}

          {hasApplied ? (
            <button disabled>
              Already Applied ✓
            </button>
          ) : (
            <button
              onClick={handleApply}
            >
              Apply Now
            </button>
          )}

          <button
            onClick={() =>
              setSelectedJob(null)
            }
          >
            Close
          </button>
        </div>
      )}

      <hr />

      {/* =========================
          MY APPLICATIONS
      ========================= */}

      <h2>My Applications</h2>

      {applicationsLoading && (
        <p>
          Loading applications...
        </p>
      )}

      {!applicationsLoading &&
        applications.length === 0 && (
          <p>
            You have not applied for
            any jobs yet.
          </p>
        )}

      {!applicationsLoading &&
        applications.map(
          (application) => (
            <div
              key={application._id}
            >
              <h3>
                {application.job?.title}
              </h3>

              <p>
                <strong>
                  Company:
                </strong>{" "}
                {application.job?.company}
              </p>

              <p>
                <strong>
                  Location:
                </strong>{" "}
                {application.job?.location}
              </p>

              {/* Application Status */}

              <h4>
                Application Status
              </h4>

              {application.status ===
              "rejected" ? (
                <div>
                  <p>
                    ✓ Applied
                  </p>

                  <p>
                    ✓ Application
                    Reviewed
                  </p>

                  <p>
                    ✕ Rejected
                  </p>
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
                <strong>
                  Current Status:
                </strong>{" "}
                {getStatusLabel(
                  application.status
                )}
              </p>

              <p>
                <strong>
                  Applied On:
                </strong>{" "}
                {new Date(
                  application.createdAt
                ).toLocaleDateString()}
              </p>

              <hr />
            </div>
          )
        )}
    </div>
  );
}

export default Dashboard;