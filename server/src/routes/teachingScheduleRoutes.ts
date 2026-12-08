import { Router } from "express";

import {
  getTeachingSchedules,
  getTeachingScheduleById,
  createTeachingSchedule,
  updateTeachingSchedule,
  cancelTeachingSchedule,
} from "../controllers/teachingScheduleController.js";

const router = Router();

// Get all schedules (supports teacherId, gradeId, status and date filters)
router.get("/", getTeachingSchedules);

// Get a single schedule
router.get("/:id", getTeachingScheduleById);

// Create a schedule
router.post("/", createTeachingSchedule);

// Update a schedule
router.put("/:id", updateTeachingSchedule);

// Cancel a schedule
router.patch("/:id/cancel", cancelTeachingSchedule);

export default router;
