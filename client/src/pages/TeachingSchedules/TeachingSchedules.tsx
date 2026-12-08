import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  CalendarDays,
  CalendarCheck,
  Clock,
  BookOpen,
  Search,
  RefreshCw,
  Users,
  AlertCircle,
  Filter,
  Plus,
  X,
  Save,
  CheckCircle2,
  Eye,
  User,
  GraduationCap,
  FileText,
  ClipboardList,
  Pencil,
  Trash2,
} from "lucide-react";

import api from "../../services/api";

// =====================================================
// TYPES
// =====================================================

type ScheduleStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";

interface ScheduleTeacher {
  id: string;
  name: string;
}

interface ScheduleGrade {
  id: string;
  name: string;
}

interface TeachingSchedule {
  id: string;
  subject: string;
  description?: string | null;
  date: string;
  startTime: string;
  endTime: string;
  instructions?: string | null;
  status: ScheduleStatus;
  teacher: ScheduleTeacher;
  grade: ScheduleGrade;
  createdAt?: string;
  updatedAt?: string;
}

interface AssignableGrade {
  id: string;
  name: string;
  status?: "ACTIVE" | "INACTIVE";
}

interface AssignableTeacher {
  id: string;
  name: string;
  status?: "ACTIVE" | "INACTIVE";
  grades: AssignableGrade[];
}

interface ScheduleFormData {
  teacherId: string;
  gradeId: string;
  subject: string;
  date: string;
  startTime: string;
  endTime: string;
  description: string;
  instructions: string;
}

type StatusFilter = "ALL" | ScheduleStatus;

// =====================================================
// RESPONSE HELPERS
// =====================================================

const extractSchedules = (response: any): TeachingSchedule[] => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (Array.isArray(response?.schedules)) {
    return response.schedules;
  }

  return [];
};

const extractScheduleDetail = (response: any): TeachingSchedule | null => {
  if (!response || typeof response !== "object") {
    return null;
  }

  // Backend GET by ID returns the schedule directly.
  if (response.id) {
    return response as TeachingSchedule;
  }

  // Support wrapped responses.
  if (response.schedule?.id) {
    return response.schedule as TeachingSchedule;
  }

  if (response.data?.id) {
    return response.data as TeachingSchedule;
  }

  if (response.data?.schedule?.id) {
    return response.data.schedule as TeachingSchedule;
  }

  return null;
};

const extractTeachers = (response: any): AssignableTeacher[] => {
  const data = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

  return data.filter(
    (teacher: any) =>
      teacher?.id && teacher?.name && teacher.status !== "INACTIVE",
  );
};

const extractGrades = (response: any): AssignableGrade[] => {
  const data = Array.isArray(response)
    ? response
    : Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
        ? response.data
        : [];

  return data.filter(
    (grade: any) => grade?.id && grade?.name && grade.status !== "INACTIVE",
  );
};

// =====================================================
// GENERAL HELPERS
// =====================================================

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getInitialFormData = (): ScheduleFormData => ({
  teacherId: "",
  gradeId: "",
  subject: "",
  date: getTodayDate(),
  startTime: "",
  endTime: "",
  description: "",
  instructions: "",
});

const formatDate = (date: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time: string) => {
  if (!time) return "—";

  const [hours, minutes] = time.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return time;
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-KE", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const getStatusStyles = (status: ScheduleStatus) => {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";

    case "CANCELLED":
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

    default:
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
  }
};

// =====================================================
// COMPONENT
// =====================================================

const TeachingSchedules = () => {
  const [schedules, setSchedules] = useState<TeachingSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FILTERS
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [dateFilter, setDateFilter] = useState("");

  // ASSIGN / EDIT MODAL
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [teachers, setTeachers] = useState<AssignableTeacher[]>([]);
  const [grades, setGrades] = useState<AssignableGrade[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] =
    useState<ScheduleFormData>(getInitialFormData);

  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(
    null,
  );

  // VIEW MODAL
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] =
    useState<TeachingSchedule | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");

  // CANCEL MODAL
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [scheduleToCancel, setScheduleToCancel] =
    useState<TeachingSchedule | null>(null);
  const [cancelling, setCancelling] = useState(false);

  // ===================================================
  // FETCH SCHEDULES
  // ===================================================

  const fetchSchedules = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/teaching-schedules");

      setSchedules(extractSchedules(response.data));
    } catch (err: any) {
      console.error("Failed to fetch teaching schedules:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load teaching schedules. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  // ===================================================
  // LOAD ONE SCHEDULE
  // ===================================================

  const getScheduleById = async (
    scheduleId: string,
  ): Promise<TeachingSchedule> => {
    const response = await api.get(`/teaching-schedules/${scheduleId}`);

    const schedule = extractScheduleDetail(response.data);

    if (!schedule) {
      throw new Error("The schedule details could not be found.");
    }

    return schedule;
  };

  // ===================================================
  // VIEW SCHEDULE
  // ===================================================

  const openViewSchedule = async (scheduleId: string) => {
    setIsViewModalOpen(true);
    setSelectedSchedule(null);
    setViewError("");
    setViewLoading(true);

    try {
      const schedule = await getScheduleById(scheduleId);
      setSelectedSchedule(schedule);
    } catch (err: any) {
      console.error("Failed to fetch schedule details:", err);

      setViewError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load schedule details. Please try again.",
      );
    } finally {
      setViewLoading(false);
    }
  };

  const closeViewModal = () => {
    if (viewLoading) return;

    setIsViewModalOpen(false);
    setSelectedSchedule(null);
    setViewError("");
  };

  // ===================================================
  // LOAD TEACHERS AND GRADES
  // ===================================================

  const loadAssignmentOptions = async (): Promise<boolean> => {
    try {
      setOptionsLoading(true);
      setFormError("");

      const [teachersResponse, gradesResponse] = await Promise.all([
        api.get("/teachers"),
        api.get("/grades"),
      ]);

      const availableTeachers = extractTeachers(teachersResponse.data);

      const availableGrades = extractGrades(gradesResponse.data);

      setTeachers(availableTeachers);
      setGrades(availableGrades);

      if (availableTeachers.length === 0) {
        setFormError(
          "No active teachers were found. Please add or activate a teacher first.",
        );
        return false;
      }

      if (availableGrades.length === 0) {
        setFormError(
          "No active grades were found. Please add or activate a grade first.",
        );
        return false;
      }

      return true;
    } catch (err: any) {
      console.error("Failed to load assignment options:", err);

      setFormError(
        err.response?.data?.message ||
          "Unable to load teachers and grades. Please try again.",
      );

      return false;
    } finally {
      setOptionsLoading(false);
    }
  };

  // ===================================================
  // OPEN ASSIGN MODAL
  // ===================================================

  const openAssignModal = () => {
    setEditingScheduleId(null);
    setFormData(getInitialFormData());
    setFormError("");
    setSuccessMessage("");
    setIsAssignModalOpen(true);

    void loadAssignmentOptions();
  };

  // ===================================================
  // OPEN EDIT MODAL
  // ===================================================

  const openEditSchedule = async (scheduleId: string) => {
    setEditingScheduleId(scheduleId);
    setFormData(getInitialFormData());
    setFormError("");
    setSuccessMessage("");
    setIsAssignModalOpen(true);

    const optionsLoaded = await loadAssignmentOptions();

    if (!optionsLoaded) return;

    try {
      const schedule = await getScheduleById(scheduleId);

      if (schedule.status !== "SCHEDULED") {
        setFormError("Only scheduled teaching sessions can be edited.");
        return;
      }

      setFormData({
        teacherId: schedule.teacher.id,
        gradeId: schedule.grade.id,
        subject: schedule.subject || "",
        date: schedule.date.slice(0, 10),
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        description: schedule.description || "",
        instructions: schedule.instructions || "",
      });
    } catch (err: any) {
      console.error("Failed to load schedule for editing:", err);

      setFormError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load this schedule for editing.",
      );
    }
  };

  const closeAssignModal = () => {
    if (saving) return;

    setIsAssignModalOpen(false);
    setEditingScheduleId(null);
    setFormData(getInitialFormData());
    setFormError("");
  };

  // ===================================================
  // FORM HANDLING
  // ===================================================

  const selectedTeacher = teachers.find(
    (teacher) => teacher.id === formData.teacherId,
  );

  const availableGrades = useMemo(() => {
    if (!selectedTeacher) return [];

    const assignedGradeIds =
      selectedTeacher.grades?.map((grade) => grade.id) || [];

    return grades.filter((grade) => assignedGradeIds.includes(grade.id));
  }, [selectedTeacher, grades]);

  const handleTeacherChange = (teacherId: string) => {
    setFormData((previous) => ({
      ...previous,
      teacherId,
      gradeId: "",
    }));

    setFormError("");
  };

  const handleFormChange = (field: keyof ScheduleFormData, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormError("");
  };

  // ===================================================
  // CREATE / UPDATE SCHEDULE
  // ===================================================

  const handleSaveSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (
      !formData.teacherId ||
      !formData.gradeId ||
      !formData.subject.trim() ||
      !formData.date ||
      !formData.startTime ||
      !formData.endTime
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setFormError("The end time must be later than the start time.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        teacherId: formData.teacherId,
        gradeId: formData.gradeId,
        subject: formData.subject.trim(),
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        description: formData.description.trim() || null,
        instructions: formData.instructions.trim() || null,
      };

      if (editingScheduleId) {
        await api.put(`/teaching-schedules/${editingScheduleId}`, payload);

        setSuccessMessage(
          "Teaching schedule updated successfully. The relevant teacher has been notified.",
        );
      } else {
        await api.post("/teaching-schedules", payload);

        setSuccessMessage(
          "Teaching schedule assigned successfully. The teacher has been notified.",
        );
      }

      setIsAssignModalOpen(false);
      setEditingScheduleId(null);
      setFormData(getInitialFormData());

      await fetchSchedules();
    } catch (err: any) {
      console.error("Failed to save teaching schedule:", err);

      setFormError(
        err.response?.data?.message ||
          "Unable to save this teaching schedule. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // CANCEL SCHEDULE
  // ===================================================

  const openCancelModal = (schedule: TeachingSchedule) => {
    if (schedule.status !== "SCHEDULED") return;

    setScheduleToCancel(schedule);
    setIsCancelModalOpen(true);
  };

  const closeCancelModal = () => {
    if (cancelling) return;

    setIsCancelModalOpen(false);
    setScheduleToCancel(null);
  };

  const handleCancelSchedule = async () => {
    if (!scheduleToCancel || cancelling) return;

    const scheduleId = scheduleToCancel.id;
    const subject = scheduleToCancel.subject;

    try {
      setCancelling(true);
      setError("");

      await api.patch(`/teaching-schedules/${scheduleId}/cancel`);

      setIsCancelModalOpen(false);
      setScheduleToCancel(null);

      setSuccessMessage(
        `"${subject}" has been cancelled successfully. The teacher has been notified.`,
      );

      await fetchSchedules();

      // Refresh details if this schedule is open in the View modal.
      if (selectedSchedule?.id === scheduleId) {
        try {
          const updatedSchedule = await getScheduleById(scheduleId);
          setSelectedSchedule(updatedSchedule);
        } catch (refreshError) {
          console.error(
            "Failed to refresh cancelled schedule details:",
            refreshError,
          );
        }
      }
    } catch (err: any) {
      console.error("Failed to cancel teaching schedule:", err);

      setError(
        err.response?.data?.message ||
          "Unable to cancel this schedule. Please try again.",
      );

      setIsCancelModalOpen(false);
      setScheduleToCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  // ===================================================
  // FILTER SCHEDULES
  // ===================================================

  const filteredSchedules = useMemo(() => {
    return schedules.filter((schedule) => {
      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        !searchTerm ||
        schedule.subject?.toLowerCase().includes(searchTerm) ||
        schedule.teacher?.name?.toLowerCase().includes(searchTerm) ||
        schedule.grade?.name?.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "ALL" || schedule.status === statusFilter;

      const scheduleDate = schedule.date?.slice(0, 10);

      const matchesDate = !dateFilter || scheduleDate === dateFilter;

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [schedules, search, statusFilter, dateFilter]);

  // ===================================================
  // STATISTICS
  // ===================================================

  const statistics = useMemo(
    () => ({
      total: schedules.length,
      scheduled: schedules.filter((item) => item.status === "SCHEDULED").length,
      completed: schedules.filter((item) => item.status === "COMPLETED").length,
      cancelled: schedules.filter((item) => item.status === "CANCELLED").length,
    }),
    [schedules],
  );

  // ===================================================
  // SHARED STYLES
  // ===================================================

  const cardStyle =
    "rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-colors dark:border-gray-700 dark:bg-gray-800 sm:p-5";

  const inputStyle =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#5F4A8B] focus:ring-2 focus:ring-purple-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:border-purple-400 dark:focus:ring-purple-900/30";

  const labelStyle =
    "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div className="min-w-0 space-y-5 p-4 sm:space-y-6 sm:p-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
            <span>Teachers</span>
            <span>/</span>
            <span className="font-medium text-[#5F4A8B] dark:text-purple-400">
              Teaching Schedules
            </span>
          </div>

          <h1 className="text-xl font-bold text-gray-800 dark:text-white sm:text-2xl">
            Teaching Schedules
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage teaching sessions and teacher assignments.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={fetchSchedules}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openAssignModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4e3c73]"
          >
            <Plus size={17} />
            Assign Schedule
          </button>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900/50 dark:bg-green-900/20 dark:text-green-400">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="ml-auto shrink-0"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto shrink-0"
            aria-label="Dismiss error message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* OVERVIEW CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
        <div className={cardStyle}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
                Total Schedules
              </p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800 dark:text-white">
                {statistics.total}
              </h2>
            </div>

            <div className="shrink-0 rounded-xl bg-purple-100 p-3 text-[#5F4A8B] dark:bg-purple-900/30 dark:text-purple-400">
              <CalendarDays size={22} />
            </div>
          </div>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
                Scheduled
              </p>
              <h2 className="mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
                {statistics.scheduled}
              </h2>
            </div>

            <div className="shrink-0 rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Clock size={22} />
            </div>
          </div>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
                Completed
              </p>
              <h2 className="mt-2 text-2xl font-bold text-green-600 dark:text-green-400">
                {statistics.completed}
              </h2>
            </div>

            <div className="shrink-0 rounded-xl bg-green-100 p-3 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <CalendarCheck size={22} />
            </div>
          </div>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
                Cancelled
              </p>
              <h2 className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
                {statistics.cancelled}
              </h2>
            </div>

            <div className="shrink-0 rounded-xl bg-red-100 p-3 text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <AlertCircle size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* SCHEDULE TABLE */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="border-b border-gray-100 p-4 dark:border-gray-700 sm:p-5">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-base font-semibold text-gray-800 dark:text-white sm:text-lg">
                All Teaching Sessions
              </h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                View and monitor assigned teaching sessions.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(200px,1fr)_180px_180px]">
              <div className="relative min-w-0">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by subject, teacher or grade..."
                  className={`${inputStyle} pl-10`}
                />
              </div>

              <div className="relative min-w-0">
                <Filter
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as StatusFilter)
                  }
                  className={`${inputStyle} appearance-none pl-9 pr-8`}
                >
                  <option value="ALL">All statuses</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <input
                type="date"
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                className={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex flex-col items-center justify-center px-4 py-16">
            <RefreshCw
              size={28}
              className="animate-spin text-[#5F4A8B] dark:text-purple-400"
            />

            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Loading teaching schedules...
            </p>
          </div>
        ) : filteredSchedules.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center sm:py-16">
            <div className="rounded-full bg-purple-50 p-4 text-[#5F4A8B] dark:bg-purple-900/30 dark:text-purple-400">
              <CalendarDays size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-gray-800 dark:text-white">
              {schedules.length === 0
                ? "No teaching schedules yet"
                : "No matching schedules"}
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
              {schedules.length === 0
                ? "Create your first teaching schedule using the Assign Schedule button."
                : "Try changing your search or filters to find a schedule."}
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-250 text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-700/60 dark:text-gray-300">
                <tr>
                  <th className="whitespace-nowrap px-4 py-4 font-semibold sm:px-5">
                    Teaching Session
                  </th>
                  <th className="whitespace-nowrap px-4 py-4 font-semibold sm:px-5">
                    Teacher
                  </th>
                  <th className="whitespace-nowrap px-4 py-4 font-semibold sm:px-5">
                    Grade
                  </th>
                  <th className="whitespace-nowrap px-4 py-4 font-semibold sm:px-5">
                    Date
                  </th>
                  <th className="whitespace-nowrap px-4 py-4 font-semibold sm:px-5">
                    Time
                  </th>
                  <th className="whitespace-nowrap px-4 py-4 font-semibold sm:px-5">
                    Status
                  </th>
                  <th className="whitespace-nowrap px-4 py-4 text-right font-semibold sm:px-5">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredSchedules.map((schedule) => (
                  <tr
                    key={schedule.id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-700/40"
                  >
                    <td className="px-4 py-4 sm:px-5">
                      <div className="flex items-center gap-3">
                        <div className="shrink-0 rounded-lg bg-purple-50 p-2.5 text-[#5F4A8B] dark:bg-purple-900/30 dark:text-purple-400">
                          <BookOpen size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="font-medium text-gray-800 dark:text-gray-100">
                            {schedule.subject}
                          </p>

                          <p className="mt-1 max-w-55 truncate text-xs text-gray-500 dark:text-gray-400">
                            {schedule.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 sm:px-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Users size={15} className="shrink-0 text-gray-400" />
                        {schedule.teacher?.name || "Unknown teacher"}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {schedule.grade?.name || "Unknown grade"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {formatDate(schedule.date)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {formatTime(schedule.startTime)}
                      <span className="mx-1 text-gray-400">–</span>
                      {formatTime(schedule.endTime)}
                    </td>

                    <td className="px-4 py-4 sm:px-5">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${getStatusStyles(schedule.status)}`}
                      >
                        {schedule.status.replace("_", " ")}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-4 sm:px-5">
                      <div className="flex items-center justify-end gap-2">
                        {/* VIEW */}
                        <button
                          type="button"
                          onClick={() => openViewSchedule(schedule.id)}
                          title="View schedule details"
                          aria-label={`View ${schedule.subject} schedule`}
                          className="inline-flex items-center justify-center rounded-lg border border-purple-200 bg-purple-50 p-2 text-[#5F4A8B] transition hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-300 dark:hover:bg-purple-900/40"
                        >
                          <Eye size={16} />
                        </button>

                        {/* EDIT */}
                        <button
                          type="button"
                          onClick={() => openEditSchedule(schedule.id)}
                          disabled={schedule.status !== "SCHEDULED"}
                          title={
                            schedule.status === "SCHEDULED"
                              ? "Edit schedule"
                              : "Only scheduled sessions can be edited"
                          }
                          aria-label={`Edit ${schedule.subject} schedule`}
                          className="inline-flex items-center justify-center rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300 dark:hover:bg-blue-900/40"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* CANCEL */}
                        <button
                          type="button"
                          onClick={() => openCancelModal(schedule)}
                          disabled={schedule.status !== "SCHEDULED"}
                          title={
                            schedule.status === "SCHEDULED"
                              ? "Cancel schedule"
                              : "This schedule cannot be cancelled"
                          }
                          aria-label={`Cancel ${schedule.subject} schedule`}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300 dark:hover:bg-red-900/40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        {!loading && filteredSchedules.length > 0 && (
          <div className="border-t border-gray-100 px-4 py-4 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400 sm:px-5 sm:text-sm">
            Showing {filteredSchedules.length} of {schedules.length} schedules
          </div>
        )}
      </div>

      {/* =================================================
          VIEW SCHEDULE DETAILS MODAL
      ================================================= */}

      {isViewModalOpen && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-[2px] sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeViewModal();
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
            <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700 sm:px-6">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-purple-100 p-3 text-[#5F4A8B] dark:bg-purple-900/30 dark:text-purple-400">
                  <BookOpen size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                    Schedule Details
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    View the complete teaching session information.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeViewModal}
                disabled={viewLoading}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-700 dark:hover:text-white"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-5 sm:p-6">
              {viewLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <RefreshCw
                    size={30}
                    className="animate-spin text-[#5F4A8B] dark:text-purple-400"
                  />

                  <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                    Loading schedule details...
                  </p>
                </div>
              ) : viewError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-900/20">
                  <div className="flex items-start gap-3 text-red-700 dark:text-red-400">
                    <AlertCircle size={21} className="mt-0.5 shrink-0" />

                    <div>
                      <h3 className="font-semibold">Unable to load schedule</h3>

                      <p className="mt-1 text-sm">{viewError}</p>
                    </div>
                  </div>
                </div>
              ) : selectedSchedule ? (
                <div className="space-y-5">
                  <div className="rounded-xl bg-purple-50 p-4 dark:bg-purple-900/20">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-purple-600 dark:text-purple-400">
                          Teaching Session
                        </p>

                        <h3 className="mt-1 text-xl font-bold text-gray-800 dark:text-white">
                          {selectedSchedule.subject}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyles(selectedSchedule.status)}`}
                      >
                        {selectedSchedule.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-gray-100 p-4 dark:border-gray-700">
                      <div className="flex items-center gap-2 text-gray-400">
                        <User size={17} />
                        <span className="text-xs font-medium uppercase tracking-wide">
                          Assigned Teacher
                        </span>
                      </div>

                      <p className="mt-2 font-semibold text-gray-800 dark:text-white">
                        {selectedSchedule.teacher?.name || "Unknown teacher"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4 dark:border-gray-700">
                      <div className="flex items-center gap-2 text-gray-400">
                        <GraduationCap size={18} />
                        <span className="text-xs font-medium uppercase tracking-wide">
                          Assigned Grade
                        </span>
                      </div>

                      <p className="mt-2 font-semibold text-gray-800 dark:text-white">
                        {selectedSchedule.grade?.name || "Unknown grade"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-100 p-4 dark:border-gray-700">
                    <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white">
                      <CalendarDays
                        size={18}
                        className="text-[#5F4A8B] dark:text-purple-400"
                      />
                      Schedule Date and Time
                    </h4>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Scheduled Date
                        </p>

                        <p className="mt-1 font-medium text-gray-800 dark:text-gray-200">
                          {formatDate(selectedSchedule.date)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Session Time
                        </p>

                        <p className="mt-1 font-medium text-gray-800 dark:text-gray-200">
                          {formatTime(selectedSchedule.startTime)}
                          <span className="mx-1 text-gray-400">–</span>
                          {formatTime(selectedSchedule.endTime)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-100 p-4 dark:border-gray-700">
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white">
                      <FileText
                        size={18}
                        className="text-[#5F4A8B] dark:text-purple-400"
                      />
                      Description
                    </h4>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600 dark:text-gray-300">
                      {selectedSchedule.description?.trim() ||
                        "No description provided."}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-100 p-4 dark:border-gray-700">
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white">
                      <ClipboardList
                        size={18}
                        className="text-[#5F4A8B] dark:text-purple-400"
                      />
                      Instructions for Teacher
                    </h4>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600 dark:text-gray-300">
                      {selectedSchedule.instructions?.trim() ||
                        "No additional instructions provided."}
                    </p>
                  </div>

                  {(selectedSchedule.createdAt ||
                    selectedSchedule.updatedAt) && (
                    <div className="border-t border-gray-100 pt-4 dark:border-gray-700">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {selectedSchedule.createdAt && (
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Created
                            </p>

                            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                              {formatDate(selectedSchedule.createdAt)}
                            </p>
                          </div>
                        )}

                        {selectedSchedule.updatedAt && (
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Last Updated
                            </p>

                            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                              {formatDate(selectedSchedule.updatedAt)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div className="flex justify-end border-t border-gray-100 bg-gray-50 px-5 py-4 dark:border-gray-700 dark:bg-gray-800 sm:px-6">
              <button
                type="button"
                onClick={closeViewModal}
                disabled={viewLoading}
                className="rounded-lg bg-[#5F4A8B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4e3c73] disabled:opacity-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================
          ASSIGN / EDIT SCHEDULE MODAL
      ================================================= */}

      {isAssignModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-[2px] sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAssignModal();
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
            {/* HEADER */}
            <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700 sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-purple-100 p-2 text-[#5F4A8B] dark:bg-purple-900/30 dark:text-purple-400">
                    {editingScheduleId ? (
                      <Pencil size={19} />
                    ) : (
                      <CalendarDays size={19} />
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                    {editingScheduleId
                      ? "Edit Teaching Schedule"
                      : "Assign Teaching Schedule"}
                  </h2>
                </div>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {editingScheduleId
                    ? "Update the teaching session information and assignment."
                    : "Create a teaching session and assign it to a teacher."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeAssignModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-700 dark:hover:text-white"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSaveSchedule}>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 sm:p-6">
                {formError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {optionsLoading ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <RefreshCw
                      size={25}
                      className="animate-spin text-[#5F4A8B] dark:text-purple-400"
                    />

                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                      Loading teachers and grades...
                    </p>
                  </div>
                ) : (
                  <>
                    {/* TEACHER AND GRADE */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelStyle}>
                          Assign Teacher <span className="text-red-500">*</span>
                        </label>

                        <select
                          value={formData.teacherId}
                          onChange={(event) =>
                            handleTeacherChange(event.target.value)
                          }
                          className={inputStyle}
                          required
                        >
                          <option value="">Select teacher</option>

                          {teachers.map((teacher) => (
                            <option key={teacher.id} value={teacher.id}>
                              {teacher.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={labelStyle}>
                          Select Grade <span className="text-red-500">*</span>
                        </label>

                        <select
                          value={formData.gradeId}
                          onChange={(event) =>
                            handleFormChange("gradeId", event.target.value)
                          }
                          className={inputStyle}
                          disabled={!formData.teacherId}
                          required
                        >
                          <option value="">
                            {formData.teacherId
                              ? "Select assigned grade"
                              : "Select a teacher first"}
                          </option>

                          {availableGrades.map((grade) => (
                            <option key={grade.id} value={grade.id}>
                              {grade.name}
                            </option>
                          ))}
                        </select>

                        {selectedTeacher && availableGrades.length === 0 && (
                          <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">
                            This teacher has no active grade assignments.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* SUBJECT */}
                    <div>
                      <label className={labelStyle}>
                        Teaching Subject / Session Title{" "}
                        <span className="text-red-500">*</span>
                      </label>

                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(event) =>
                          handleFormChange("subject", event.target.value)
                        }
                        placeholder="Enter teaching session title"
                        className={inputStyle}
                        required
                      />
                    </div>

                    {/* DATE AND TIME */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className={labelStyle}>
                          Date <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="date"
                          value={formData.date}
                          onChange={(event) =>
                            handleFormChange("date", event.target.value)
                          }
                          className={inputStyle}
                          required
                        />
                      </div>

                      <div>
                        <label className={labelStyle}>
                          Start Time <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="time"
                          value={formData.startTime}
                          onChange={(event) =>
                            handleFormChange("startTime", event.target.value)
                          }
                          className={inputStyle}
                          required
                        />
                      </div>

                      <div>
                        <label className={labelStyle}>
                          End Time <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="time"
                          value={formData.endTime}
                          onChange={(event) =>
                            handleFormChange("endTime", event.target.value)
                          }
                          className={inputStyle}
                          required
                        />
                      </div>
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                      <label className={labelStyle}>
                        Description{" "}
                        <span className="font-normal text-gray-400">
                          (Optional)
                        </span>
                      </label>

                      <textarea
                        value={formData.description}
                        onChange={(event) =>
                          handleFormChange("description", event.target.value)
                        }
                        placeholder="Briefly describe what the teaching session will cover..."
                        rows={3}
                        className={`${inputStyle} resize-y`}
                      />
                    </div>

                    {/* INSTRUCTIONS */}
                    <div>
                      <label className={labelStyle}>
                        Instructions for Teacher{" "}
                        <span className="font-normal text-gray-400">
                          (Optional)
                        </span>
                      </label>

                      <textarea
                        value={formData.instructions}
                        onChange={(event) =>
                          handleFormChange("instructions", event.target.value)
                        }
                        placeholder="Add preparation notes, materials or other instructions..."
                        rows={3}
                        className={`${inputStyle} resize-y`}
                      />
                    </div>

                    {/* NOTIFICATION NOTE */}
                    <div className="flex items-start gap-2 rounded-lg bg-purple-50 p-3 text-sm text-purple-800 dark:bg-purple-900/20 dark:text-purple-300">
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0" />

                      <p>
                        {editingScheduleId
                          ? "The relevant teacher will automatically receive an in-app notification when this schedule is updated."
                          : "The assigned teacher will automatically receive an in-app notification when this schedule is created."}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* FOOTER */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  onClick={closeAssignModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    optionsLoading ||
                    teachers.length === 0 ||
                    grades.length === 0
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5F4A8B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4e3c73] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      {editingScheduleId ? "Updating..." : "Assigning..."}
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      {editingScheduleId ? "Save Changes" : "Assign Schedule"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          CANCEL SCHEDULE CONFIRMATION MODAL
      ================================================= */}

      {isCancelModalOpen && scheduleToCancel && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCancelModal();
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
            <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-100 p-3 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                  <AlertCircle size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                    Cancel Teaching Schedule
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Confirm this action.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancelling}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-700 dark:hover:text-white"
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                Are you sure you want to cancel{" "}
                <strong className="text-gray-800 dark:text-white">
                  {scheduleToCancel.subject}
                </strong>
                ?
              </p>

              <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Teacher
                    </span>

                    <span className="text-right font-medium text-gray-800 dark:text-gray-200">
                      {scheduleToCancel.teacher?.name || "Unknown teacher"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Grade
                    </span>

                    <span className="text-right font-medium text-gray-800 dark:text-gray-200">
                      {scheduleToCancel.grade?.name || "Unknown grade"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Date
                    </span>

                    <span className="text-right font-medium text-gray-800 dark:text-gray-200">
                      {formatDate(scheduleToCancel.date)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Time
                    </span>

                    <span className="text-right font-medium text-gray-800 dark:text-gray-200">
                      {formatTime(scheduleToCancel.startTime)}
                      {" – "}
                      {formatTime(scheduleToCancel.endTime)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-300">
                This session will be marked as cancelled. It will not be
                permanently deleted, and the assigned teacher will be notified.
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancelling}
                className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                Keep Schedule
              </button>

              <button
                type="button"
                onClick={handleCancelSchedule}
                disabled={cancelling}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cancelling ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Confirm Cancellation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeachingSchedules;
