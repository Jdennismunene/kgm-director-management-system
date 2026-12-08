import { Router } from "express";

import {
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
} from "../controllers/teacherController.js";

import {
  getTeacherSchedules,
  getTeacherNotifications,
  markTeacherNotificationAsRead,
} from "../controllers/teacherPortalController.js";

const router = Router();

// =====================================================
// TEACHER MANAGEMENT
// =====================================================

router.get("/", getTeachers);
router.post("/", createTeacher);

router.get("/:id", getTeacherById);
router.put("/:id", updateTeacher);
router.delete("/:id", deleteTeacher);

// =====================================================
// TEACHER PORTAL - SCHEDULES
// =====================================================

router.get("/:id/schedules", getTeacherSchedules);

// =====================================================
// TEACHER PORTAL - NOTIFICATIONS
// =====================================================

router.get("/:id/notifications", getTeacherNotifications);

router.patch(
  "/:id/notifications/:notificationId/read",
  markTeacherNotificationAsRead,
);

export default router;
