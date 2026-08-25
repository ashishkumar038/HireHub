import express from "express";

import {
  applyForJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
} from "../controllers/application.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();


// Job seeker applies for a job
router.post(
  "/:jobId/apply",
  protect,
  applyForJob
);


// Job seeker gets own applications
router.get(
  "/my",
  protect,
  getMyApplications
);


// Recruiter gets applicants of their job
router.get(
  "/job/:jobId",
  protect,
  getJobApplicants
);


// Recruiter updates application status
router.put(
  "/:applicationId/status",
  protect,
  updateApplicationStatus
);


export default router;