import type { Request, Response } from "express";
import prisma from "../lib/prisma.js";

// =====================================================
// HELPER: VALIDATE TIME FORMAT
// =====================================================

const isValidTime = (time: string): boolean => {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
};

// =====================================================
// HELPER: CHECK FOR OVERLAPPING TEACHING SCHEDULES
// =====================================================

const hasScheduleConflict = async (
  teacherId: string,
  date: Date,
  startTime: string,
  endTime: string,
  excludeScheduleId?: string,
): Promise<boolean> => {
  const dayStart = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );

  const nextDay = new Date(dayStart);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);

  const conflict = await prisma.teachingSchedule.findFirst({
    where: {
      teacherId,

      date: {
        gte: dayStart,
        lt: nextDay,
      },

      status: {
        not: "CANCELLED",
      },

      // An overlap exists when:
      // Existing start is before the new end,
      // AND existing end is after the new start.
      startTime: {
        lt: endTime,
      },

      endTime: {
        gt: startTime,
      },

      ...(excludeScheduleId && {
        id: {
          not: excludeScheduleId,
        },
      }),
    },
    select: {
      id: true,
      subject: true,
      startTime: true,
      endTime: true,
    },
  });

  return Boolean(conflict);
};

// =====================================================
// GET ALL TEACHING SCHEDULES
// =====================================================

export const getTeachingSchedules = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { teacherId, gradeId, status, date } = req.query;

    const schedules = await prisma.teachingSchedule.findMany({
      where: {
        ...(teacherId && { teacherId: String(teacherId) }),

        ...(gradeId && { gradeId: String(gradeId) }),

        ...(status && {
          status: String(status) as "SCHEDULED" | "COMPLETED" | "CANCELLED",
        }),

        ...(date && {
          date: {
            gte: new Date(`${String(date)}T00:00:00.000Z`),
            lt: new Date(
              new Date(`${String(date)}T00:00:00.000Z`).getTime() +
                24 * 60 * 60 * 1000,
            ),
          },
        }),
      },

      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        grade: true,
      },

      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    res.status(200).json(schedules);
  } catch (error) {
    console.error("Error fetching teaching schedules:", error);

    res.status(500).json({
      message: "Failed to fetch teaching schedules",
    });
  }
};

// =====================================================
// GET SINGLE TEACHING SCHEDULE
// =====================================================

export const getTeachingScheduleById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const schedule = await prisma.teachingSchedule.findUnique({
      where: {
        id: String(id),
      },

      include: {
        teacher: true,
        grade: true,
        notifications: true,
      },
    });

    if (!schedule) {
      res.status(404).json({
        message: "Teaching schedule not found",
      });

      return;
    }

    res.status(200).json(schedule);
  } catch (error) {
    console.error("Error fetching teaching schedule:", error);

    res.status(500).json({
      message: "Failed to fetch teaching schedule",
    });
  }
};

// =====================================================
// CREATE TEACHING SCHEDULE
// =====================================================

export const createTeachingSchedule = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      subject,
      description,
      date,
      startTime,
      endTime,
      instructions,
      teacherId,
      gradeId,
    } = req.body;

    // -------------------------------------------------
    // VALIDATE REQUIRED FIELDS
    // -------------------------------------------------

    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      !date ||
      !startTime ||
      !endTime ||
      !teacherId ||
      !gradeId
    ) {
      res.status(400).json({
        message:
          "Subject, date, start time, end time, teacher and grade are required",
      });

      return;
    }

    // -------------------------------------------------
    // VALIDATE DATE
    // -------------------------------------------------

    const scheduleDate = new Date(date);

    if (Number.isNaN(scheduleDate.getTime())) {
      res.status(400).json({
        message: "Invalid teaching date",
      });

      return;
    }

    // -------------------------------------------------
    // VALIDATE TIMES
    // -------------------------------------------------

    if (
      typeof startTime !== "string" ||
      typeof endTime !== "string" ||
      !isValidTime(startTime) ||
      !isValidTime(endTime)
    ) {
      res.status(400).json({
        message: "Times must use HH:mm format",
      });

      return;
    }

    if (startTime >= endTime) {
      res.status(400).json({
        message: "End time must be later than start time",
      });

      return;
    }

    // -------------------------------------------------
    // CHECK TEACHER AND ASSIGNED GRADES
    // -------------------------------------------------

    const teacher = await prisma.teacher.findUnique({
      where: {
        id: String(teacherId),
      },

      include: {
        grades: true,
      },
    });

    if (!teacher) {
      res.status(404).json({
        message: "Assigned teacher not found",
      });

      return;
    }

    if (teacher.status !== "ACTIVE") {
      res.status(400).json({
        message: "Cannot assign a schedule to an inactive teacher",
      });

      return;
    }

    const grade = teacher.grades.find((item) => item.id === String(gradeId));

    if (!grade) {
      res.status(400).json({
        message: "This grade is not assigned to the selected teacher",
      });

      return;
    }

    // -------------------------------------------------
    // CHECK FOR OVERLAPPING SCHEDULES
    // -------------------------------------------------

    const hasConflict = await hasScheduleConflict(
      teacher.id,
      scheduleDate,
      startTime,
      endTime,
    );

    if (hasConflict) {
      res.status(409).json({
        message:
          "This teacher already has a teaching schedule that overlaps with this time. Please choose another time.",
      });

      return;
    }

    // -------------------------------------------------
    // CREATE SCHEDULE AND NOTIFICATION TOGETHER
    // -------------------------------------------------

    const schedule = await prisma.$transaction(async (tx) => {
      const newSchedule = await tx.teachingSchedule.create({
        data: {
          subject: subject.trim(),
          description: description || null,
          date: scheduleDate,
          startTime,
          endTime,
          instructions: instructions || null,
          teacherId: teacher.id,
          gradeId: grade.id,
        },

        include: {
          teacher: true,
          grade: true,
        },
      });

      await tx.teacherNotification.create({
        data: {
          title: "New Teaching Schedule",

          message: `You have been assigned to teach ${subject.trim()} for ${grade.name} on ${scheduleDate.toLocaleDateString()}. Time: ${startTime} - ${endTime}.`,

          teacherId: teacher.id,
          scheduleId: newSchedule.id,
        },
      });

      return newSchedule;
    });

    res.status(201).json({
      message: "Teaching schedule created successfully",
      schedule,
    });
  } catch (error) {
    console.error("Error creating teaching schedule:", error);

    res.status(500).json({
      message: "Failed to create teaching schedule",
    });
  }
};

// =====================================================
// UPDATE TEACHING SCHEDULE
// =====================================================

export const updateTeachingSchedule = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const {
      subject,
      description,
      date,
      startTime,
      endTime,
      instructions,
      teacherId,
      gradeId,
    } = req.body;

    // -------------------------------------------------
    // FIND EXISTING SCHEDULE
    // -------------------------------------------------

    const existingSchedule = await prisma.teachingSchedule.findUnique({
      where: {
        id: String(id),
      },

      include: {
        teacher: true,
        grade: true,
      },
    });

    if (!existingSchedule) {
      res.status(404).json({
        message: "Teaching schedule not found",
      });

      return;
    }

    if (existingSchedule.status === "CANCELLED") {
      res.status(400).json({
        message: "A cancelled schedule cannot be updated",
      });

      return;
    }

    // -------------------------------------------------
    // VALIDATE SUBJECT IF PROVIDED
    // -------------------------------------------------

    if (
      subject !== undefined &&
      (typeof subject !== "string" || !subject.trim())
    ) {
      res.status(400).json({
        message: "Subject cannot be empty",
      });

      return;
    }

    // -------------------------------------------------
    // VALIDATE DATE
    // -------------------------------------------------

    const updatedDate =
      date !== undefined ? new Date(date) : existingSchedule.date;

    if (Number.isNaN(updatedDate.getTime())) {
      res.status(400).json({
        message: "Invalid teaching date",
      });

      return;
    }

    // -------------------------------------------------
    // VALIDATE TIMES
    // -------------------------------------------------

    const updatedStartTime = startTime ?? existingSchedule.startTime;
    const updatedEndTime = endTime ?? existingSchedule.endTime;

    if (
      typeof updatedStartTime !== "string" ||
      typeof updatedEndTime !== "string" ||
      !isValidTime(updatedStartTime) ||
      !isValidTime(updatedEndTime)
    ) {
      res.status(400).json({
        message: "Times must use HH:mm format",
      });

      return;
    }

    if (updatedStartTime >= updatedEndTime) {
      res.status(400).json({
        message: "End time must be later than start time",
      });

      return;
    }

    // -------------------------------------------------
    // VALIDATE TEACHER AND GRADE
    // -------------------------------------------------

    const newTeacherId = teacherId ?? existingSchedule.teacherId;
    const newGradeId = gradeId ?? existingSchedule.gradeId;

    const teacher = await prisma.teacher.findUnique({
      where: {
        id: String(newTeacherId),
      },

      include: {
        grades: true,
      },
    });

    if (!teacher) {
      res.status(404).json({
        message: "Assigned teacher not found",
      });

      return;
    }

    if (teacher.status !== "ACTIVE") {
      res.status(400).json({
        message: "Cannot assign a schedule to an inactive teacher",
      });

      return;
    }

    const grade = teacher.grades.find((item) => item.id === String(newGradeId));

    if (!grade) {
      res.status(400).json({
        message: "This grade is not assigned to the selected teacher",
      });

      return;
    }

    // -------------------------------------------------
    // CHECK FOR OVERLAPPING SCHEDULES
    // -------------------------------------------------

    const hasConflict = await hasScheduleConflict(
      teacher.id,
      updatedDate,
      updatedStartTime,
      updatedEndTime,
      String(id),
    );

    if (hasConflict) {
      res.status(409).json({
        message:
          "This teacher already has another teaching schedule that overlaps with this time. Please choose another time.",
      });

      return;
    }

    // -------------------------------------------------
    // UPDATE SCHEDULE AND CREATE NOTIFICATIONS
    // -------------------------------------------------

    const updatedSchedule = await prisma.$transaction(async (tx) => {
      const updated = await tx.teachingSchedule.update({
        where: {
          id: String(id),
        },

        data: {
          ...(subject !== undefined && {
            subject: subject.trim(),
          }),

          ...(description !== undefined && {
            description: description || null,
          }),

          date: updatedDate,
          startTime: updatedStartTime,
          endTime: updatedEndTime,

          ...(instructions !== undefined && {
            instructions: instructions || null,
          }),

          teacherId: teacher.id,
          gradeId: grade.id,
        },

        include: {
          teacher: true,
          grade: true,
        },
      });

      const message =
        `Your teaching schedule has been updated. ` +
        `${updated.subject} - ${grade.name}, ` +
        `${updatedDate.toLocaleDateString()}, ` +
        `${updatedStartTime} - ${updatedEndTime}.`;

      // Notify the previously assigned teacher if reassigned.
      if (existingSchedule.teacherId !== teacher.id) {
        await tx.teacherNotification.create({
          data: {
            title: "Teaching Schedule Reassigned",

            message:
              `Your previous teaching assignment for ` +
              `${existingSchedule.subject} has been reassigned to another teacher.`,

            teacherId: existingSchedule.teacherId,
            scheduleId: updated.id,
          },
        });
      }

      // Notify the currently assigned teacher.
      await tx.teacherNotification.create({
        data: {
          title: "Teaching Schedule Updated",
          message,
          teacherId: teacher.id,
          scheduleId: updated.id,
        },
      });

      return updated;
    });

    res.status(200).json({
      message: "Teaching schedule updated successfully",
      schedule: updatedSchedule,
    });
  } catch (error) {
    console.error("Error updating teaching schedule:", error);

    res.status(500).json({
      message: "Failed to update teaching schedule",
    });
  }
};

// =====================================================
// CANCEL TEACHING SCHEDULE
// =====================================================

export const cancelTeachingSchedule = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const existingSchedule = await prisma.teachingSchedule.findUnique({
      where: {
        id: String(id),
      },
    });

    if (!existingSchedule) {
      res.status(404).json({
        message: "Teaching schedule not found",
      });

      return;
    }

    if (existingSchedule.status === "CANCELLED") {
      res.status(400).json({
        message: "This schedule is already cancelled",
      });

      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const schedule = await tx.teachingSchedule.update({
        where: {
          id: String(id),
        },

        data: {
          status: "CANCELLED",
        },

        include: {
          teacher: true,
          grade: true,
        },
      });

      await tx.teacherNotification.create({
        data: {
          title: "Teaching Schedule Cancelled",

          message:
            `Your teaching session "${schedule.subject}" ` +
            `for ${schedule.grade.name} on ` +
            `${schedule.date.toLocaleDateString()} ` +
            `has been cancelled by the Director.`,

          teacherId: schedule.teacherId,
          scheduleId: schedule.id,
        },
      });

      return schedule;
    });

    res.status(200).json({
      message: "Teaching schedule cancelled successfully",
      schedule: result,
    });
  } catch (error) {
    console.error("Error cancelling teaching schedule:", error);

    res.status(500).json({
      message: "Failed to cancel teaching schedule",
    });
  }
};
