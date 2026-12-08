import { Request, Response } from "express";
import prisma from "../lib/prisma.js";

// =====================================================
// GET SCHEDULES ASSIGNED TO A TEACHER
// =====================================================

export const getTeacherSchedules = async (req: Request, res: Response) => {
  try {
    const teacherId = String(req.params.id);

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
      select: { id: true },
    });

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found.",
      });
    }

    const schedules = await prisma.teachingSchedule.findMany({
      where: {
        teacherId,
      },
      include: {
        grade: true,
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return res.status(200).json({
      message: "Teacher schedules retrieved successfully.",
      schedules,
    });
  } catch (error) {
    console.error("Get teacher schedules error:", error);

    return res.status(500).json({
      message: "Failed to retrieve teacher schedules.",
    });
  }
};

// =====================================================
// GET NOTIFICATIONS FOR A TEACHER
// =====================================================

export const getTeacherNotifications = async (req: Request, res: Response) => {
  try {
    const teacherId = String(req.params.id);

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
      select: { id: true },
    });

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found.",
      });
    }

    const notifications = await prisma.teacherNotification.findMany({
      where: {
        teacherId,
      },
      include: {
        schedule: {
          include: {
            grade: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    return res.status(200).json({
      message: "Teacher notifications retrieved successfully.",
      notifications,
    });
  } catch (error) {
    console.error("Get teacher notifications error:", error);

    return res.status(500).json({
      message: "Failed to retrieve teacher notifications.",
    });
  }
};

// =====================================================
// MARK A TEACHER NOTIFICATION AS READ
// =====================================================

export const markTeacherNotificationAsRead = async (
  req: Request,
  res: Response,
) => {
  try {
    const teacherId = String(req.params.id);
    const notificationId = String(req.params.notificationId);

    const notification = await prisma.teacherNotification.findFirst({
      where: {
        id: notificationId,
        teacherId,
      },
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    const updatedNotification = await prisma.teacherNotification.update({
      where: {
        id: notificationId,
      },
      data: {
        isRead: true,
        readAt: notification.readAt ?? new Date(),
      },
    });

    return res.status(200).json({
      message: "Notification marked as read.",
      notification: updatedNotification,
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      message: "Failed to update notification.",
    });
  }
};
