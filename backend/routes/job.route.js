import express from "express";

import {
  createJob,
  getJobs,
  updateJob,
  deleteJob,
} from "../controllers/job.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Create Job
router.post("/", protect, createJob);

// Get All Jobs
router.get("/", getJobs);

// Update Job
router.put("/:id", protect, updateJob);

// Delete Job
router.delete("/:id", protect, deleteJob);

export default router;