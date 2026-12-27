
import Application from "../models/application.model.js";
import Job from "../models/job.model.js";
import getSkillMatch from "../utils/skillMatcher.js";

// Apply for Job
export const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const existingApplication =
      await Application.findOne({
        job: jobId,
        applicant: req.user._id,
      });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      status: "applied",
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Get My Applications - Student
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user._id,
    })
      .populate("job")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Get Applicants for a Job - Recruiter
export const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Only job owner can see applicants
    if (
      job.createdBy.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to view these applicants",
      });
    }

    const applications = await Application.find({
      job: jobId,
    })
      .populate(
        "applicant",
        "name email role skills education resume profilePhoto"
      )
      .populate(
        "job",
        "title company location skills"
      )
      .sort({ createdAt: -1 });

    // Calculate skill matching for every applicant
    const applicationsWithSkillMatch =
      applications.map((application) => {
        const jobSkills =
          application.job?.skills || [];

        const candidateSkills =
          application.applicant?.skills || [];

        const skillMatch = getSkillMatch(
          jobSkills,
          candidateSkills
        );

        return {
          ...application.toObject(),
          skillMatch,
        };
      });

    res.status(200).json({
      success: true,
      applications: applicationsWithSkillMatch,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Update Application Status - Recruiter
export const updateApplicationStatus = async (
  req,
  res
) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "applied",
      "shortlisted",
      "interview",
      "selected",
      "rejected",
    ];

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const application =
      await Application.findById(
        applicationId
      ).populate("job");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    // Only recruiter who created the job
    // can update application status
    if (
      application.job.createdBy.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to update this application",
      });
    }

    application.status = status;

    await application.save();

    const updatedApplication =
      await Application.findById(
        application._id
      )
        .populate(
          "applicant",
          "name email role skills education resume profilePhoto"
        )
        .populate(
          "job",
          "title company location skills"
        );

    res.status(200).json({
      success: true,
      message:
        "Application status updated successfully",
      application: updatedApplication,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
