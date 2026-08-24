import express from "express";
import {
  createJob,
  getJobs,
} from "../controllers/job.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Create Job
router.post("/", protect, createJob);

// Get All Jobs
router.get("/", getJobs);

export default router;