import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Edit,
  GraduationCap,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Teacher, UpdateTeacherData } from "../../services/teacherService";
import api from "../../services/api";
import { useTeachers } from "../../context/TeachersContext";
import EditTeacherTeachingModal from "./EditTeacherTeachingModal";

interface TeacherTeachingProps {
  teacher: Teacher;
}

interface TeachingSchedule {
  id: string;
  subject: string;
  description?: string | null;
  date: string;
  startTime: string;
  endTime: string;
  instructions?: string | null;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  grade: {
    id: string;
    name: string;
  };
}

type ScheduleResponse =
  | TeachingSchedule[]
  | {
      schedules?: TeachingSchedule[];
      data?: TeachingSchedule[] | { schedules?: TeachingSchedule[] };
    };

const getSchedulesFromResponse = (
  response: ScheduleResponse,
): TeachingSchedule[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.schedules)) {
    return response.schedules;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (
    response.data &&
    !Array.isArray(response.data) &&
    Array.isArray(response.data.schedules)
  ) {
    return response.data.schedules;
  }

  return [];
};

const formatDate = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatTime = (time: string): string => {
  const match = time.match(/^(\d{2}):(\d{2})$/);

  if (!match) {
    return time;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
};

const getStatusStyles = (status: TeachingSchedule["status"]) => {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";

    case "CANCELLED":
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

    default:
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
  }
};

const TeacherTeaching = ({ teacher }: TeacherTeachingProps) => {
  const { updateTeacher } = useTeachers();

  const [showEditModal, setShowEditModal] = useState(false);
  const [schedules, setSchedules] = useState<TeachingSchedule[]>([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [scheduleError, setScheduleError] = useState("");

  // =====================================================
  // FETCH TEACHER'S ASSIGNED SCHEDULES
  // =====================================================

  useEffect(() => {
    let isMounted = true;

    const fetchSchedules = async () => {
      setLoadingSchedules(true);
      setScheduleError("");

      try {
        const response = await api.get<ScheduleResponse>(
          `/teachers/${teacher.id}/schedules`,
        );

        const fetchedSchedules = getSchedulesFromResponse(response.data);

        if (isMounted) {
          setSchedules(fetchedSchedules);
        }
      } catch (error) {
        console.error("Failed to fetch teaching schedules:", error);

        if (isMounted) {
          setScheduleError(
            "Unable to load teaching schedules. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoadingSchedules(false);
        }
      }
    };

    fetchSchedules();

    return () => {
      isMounted = false;
    };
  }, [teacher.id]);

  // =====================================================
  // TEACHING SUMMARY
  // =====================================================

  const teachingStats = [
    {
      label: "Assigned Grades",
      value: teacher.grades.length,
      icon: GraduationCap,
    },
    {
      label: "Classes",
      value: teacher.grades.length,
      icon: BookOpen,
    },
    {
      label: "Students",
      value: "—",
      icon: Users,
    },
    {
      label: "Status",
      value: teacher.status === "ACTIVE" ? "Active" : "Inactive",
      icon: CheckCircle2,
    },
  ];

  // =====================================================
  // UPDATE TEACHER
  // =====================================================

  const handleUpdateTeacher = async (id: string, data: UpdateTeacherData) => {
    await updateTeacher(id, data);
    setShowEditModal(false);
  };

  // =====================================================
  // SORT SCHEDULES
  // =====================================================

  const sortedSchedules = [...schedules].sort((a, b) => {
    const dateDifference =
      new Date(a.date).getTime() - new Date(b.date).getTime();

    if (dateDifference !== 0) {
      return dateDifference;
    }

    return a.startTime.localeCompare(b.startTime);
  });

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="space-y-6">
      {/* Teaching Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {teachingStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#365452]/10 dark:bg-[#8eb0ac]/10">
                  <Icon
                    size={19}
                    className="text-[#365452] dark:text-[#8eb0ac]"
                  />
                </div>

                <span className="text-xs font-medium text-gray-400">
                  Current
                </span>
              </div>

              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                {stat.label}
              </p>

              <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </p>

              {stat.label === "Students" && (
                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                  Awaiting student records integration
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Assigned Grades */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Assigned Grades
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Grades currently assigned to this teacher.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-[#365452] dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-[#8eb0ac]"
          >
            <Edit size={16} />
            Edit
          </button>
        </div>

        <div className="p-6">
          {teacher.grades.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {teacher.grades.map((grade) => (
                <div
                  key={grade.id}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-700/50"
                >
                  <BookOpen
                    size={17}
                    className="text-[#365452] dark:text-[#8eb0ac]"
                  />

                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    {grade.name}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No grades assigned.
            </p>
          )}
        </div>
      </div>

      {/* Teaching Schedule */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#365452]/10 dark:bg-[#8eb0ac]/10">
              <CalendarDays
                size={18}
                className="text-[#365452] dark:text-[#8eb0ac]"
              />
            </div>

            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                Teaching Schedule
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Teaching sessions assigned to this teacher by the Director.
              </p>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loadingSchedules && (
          <div className="flex flex-col items-center justify-center px-6 py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#365452] dark:border-gray-700 dark:border-t-[#8eb0ac]" />

            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Loading teaching schedules...
            </p>
          </div>
        )}

        {/* Error */}
        {!loadingSchedules && scheduleError && (
          <div className="px-6 py-10 text-center">
            <CalendarDays size={30} className="mx-auto text-red-400" />

            <p className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">
              {scheduleError}
            </p>

            <button
              type="button"
              onClick={() => {
                setLoadingSchedules(true);
                setScheduleError("");

                api
                  .get<ScheduleResponse>(`/teachers/${teacher.id}/schedules`)
                  .then((response) => {
                    setSchedules(getSchedulesFromResponse(response.data));
                  })
                  .catch((error) => {
                    console.error(
                      "Failed to reload teaching schedules:",
                      error,
                    );
                    setScheduleError(
                      "Unable to load teaching schedules. Please try again.",
                    );
                  })
                  .finally(() => setLoadingSchedules(false));
              }}
              className="mt-4 rounded-lg bg-[#365452] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2b4442] dark:bg-[#8eb0ac] dark:text-gray-900"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loadingSchedules &&
          !scheduleError &&
          sortedSchedules.length === 0 && (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                <CalendarDays
                  size={25}
                  className="text-gray-400 dark:text-gray-300"
                />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                No teaching schedules yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                You currently have no assigned teaching sessions. Your schedule
                will appear here once the Director assigns one.
              </p>
            </div>
          )}

        {/* Schedule List */}
        {!loadingSchedules && !scheduleError && sortedSchedules.length > 0 && (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {sortedSchedules.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 px-6 py-5 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-gray-700/30"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#365452]/10 dark:bg-[#8eb0ac]/10">
                    <BookOpen
                      size={19}
                      className="text-[#365452] dark:text-[#8eb0ac]"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {item.subject}
                    </p>

                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {item.grade?.name || "Grade not specified"}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {formatDate(item.date)}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Clock size={13} />
                        {formatTime(item.startTime)} –{" "}
                        {formatTime(item.endTime)}
                      </span>
                    </div>

                    {item.description && (
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        {item.description}
                      </p>
                    )}

                    {item.instructions && (
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span className="font-semibold">Instructions:</span>{" "}
                        {item.instructions}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center sm:justify-end">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(
                      item.status,
                    )}`}
                  >
                    {item.status === "SCHEDULED"
                      ? "Scheduled"
                      : item.status === "COMPLETED"
                        ? "Completed"
                        : "Cancelled"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Teaching Modal */}
      {showEditModal && (
        <EditTeacherTeachingModal
          teacher={teacher}
          onClose={() => setShowEditModal(false)}
          onSave={handleUpdateTeacher}
        />
      )}
    </div>
  );
};

export default TeacherTeaching;
