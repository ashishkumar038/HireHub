import express from "express";

import {
  applyForJob,
  getMyApplications,
} from "../controllers/application.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Apply for a job
router.post("/:jobId/apply", protect, applyForJob);

// Get logged-in user's applications
router.get("/my", protect, getMyApplications);

export default router;