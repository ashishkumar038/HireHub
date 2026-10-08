import express from "express";

import {
  getProfile,
  updateProfile,
  uploadResume,
} from "../controllers/user.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import uploadResumeMiddleware from "../middleware/upload.middleware.js";

const router = express.Router();

router.get(
  "/profile",
  protect,
  getProfile
);

router.put(
  "/profile",
  protect,
  updateProfile
);

router.post(
  "/profile/resume",
  protect,
  uploadResumeMiddleware.single("resume"),
  uploadResume
);

export default router;