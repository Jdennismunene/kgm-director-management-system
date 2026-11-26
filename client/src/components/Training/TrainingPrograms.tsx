import { useState } from "react";
import {
  BookOpen,
  Clock3,
  GraduationCap,
  Users,
  X,
  Target,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";

import type { Trainee } from "../../pages/Training/Training";

// =====================================================
// TYPES
// =====================================================

interface TrainingProgramsProps {
  trainees: Trainee[];
}

interface TrainingProgram {
  level: string;
  title: string;
  description: string;
  duration: string;
  modules: number;
  icon: typeof GraduationCap;
  iconBackground: string;
  iconColor: string;
  objectives: string[];
  curriculum: {
    title: string;
    topics: string[];
  }[];
}

// =====================================================
// TRAINING PROGRAMS
// =====================================================

const programs: TrainingProgram[] = [
  {
    level: "Level 1",
    title: "Foundation Training",
    description:
      "Foundation-level training covering Christian education, children's ministry, Bible teaching, lesson planning and discipleship.",
    duration: "12 Weeks",
    modules: 8,
    icon: GraduationCap,
    iconBackground: "bg-blue-100 dark:bg-blue-900/30",
    iconColor: "text-blue-600 dark:text-blue-400",
    objectives: [
      "Understand the foundations of Christian education.",
      "Develop effective Bible teaching skills.",
      "Prepare age-appropriate Sunday school lessons.",
      "Understand child safety and discipleship.",
    ],
    curriculum: [
      {
        title: "Module 1: Foundations of Children's Ministry",
        topics: [
          "Purpose of children's ministry",
          "Role of a Sunday school teacher",
        ],
      },
      {
        title: "Module 2: Understanding Children",
        topics: ["Child development", "Learning needs and age groups"],
      },
      {
        title: "Module 3: Bible Teaching",
        topics: ["Bible study", "Explaining biblical lessons to children"],
      },
      {
        title: "Module 4: Lesson Planning",
        topics: ["Setting lesson objectives", "Preparing lesson activities"],
      },
      {
        title: "Module 5: Teaching Methods",
        topics: ["Storytelling", "Songs, games and group activities"],
      },
      {
        title: "Module 6: Classroom Management",
        topics: ["Managing behaviour", "Creating an inclusive classroom"],
      },
      {
        title: "Module 7: Child Protection",
        topics: [
          "Safe ministry practices",
          "Recognising safeguarding concerns",
        ],
      },
      {
        title: "Module 8: Practical Ministry",
        topics: ["Delivering a lesson", "Feedback and reflection"],
      },
    ],
  },
  {
    level: "Level 2",
    title: "Advanced Training",
    description:
      "Advanced training focused on leadership, discipleship, mentorship, ministry planning, child protection and practical ministry.",
    duration: "14 Weeks",
    modules: 10,
    icon: BookOpen,
    iconBackground: "bg-orange-100 dark:bg-orange-900/30",
    iconColor: "text-orange-600 dark:text-orange-400",
    objectives: [
      "Develop leadership skills for children's ministry.",
      "Mentor and support Sunday school teachers.",
      "Plan and evaluate ministry programs.",
      "Strengthen safeguarding and accountability.",
    ],
    curriculum: [
      {
        title: "Module 1: Advanced Christian Education",
        topics: ["Teaching principles", "Spiritual growth and formation"],
      },
      {
        title: "Module 2: Ministry Leadership",
        topics: ["Leadership responsibilities", "Team coordination"],
      },
      {
        title: "Module 3: Discipleship",
        topics: ["Discipleship pathways", "Supporting spiritual development"],
      },
      {
        title: "Module 4: Mentorship",
        topics: ["Mentoring new teachers", "Giving constructive feedback"],
      },
      {
        title: "Module 5: Ministry Planning",
        topics: ["Annual ministry plans", "Setting measurable goals"],
      },
      {
        title: "Module 6: Child Protection",
        topics: ["Safeguarding procedures", "Responding to concerns"],
      },
      {
        title: "Module 7: Curriculum Development",
        topics: ["Designing learning activities", "Reviewing lesson materials"],
      },
      {
        title: "Module 8: Parent and Church Engagement",
        topics: ["Parent communication", "Working with church leadership"],
      },
      {
        title: "Module 9: Monitoring and Evaluation",
        topics: ["Assessing learning", "Tracking ministry outcomes"],
      },
      {
        title: "Module 10: Practical Ministry Leadership",
        topics: [
          "Leading a ministry activity",
          "Presenting an improvement plan",
        ],
      },
    ],
  },
];

// =====================================================
// COMPONENT
// =====================================================

function TrainingPrograms({ trainees }: TrainingProgramsProps) {
  const [selectedProgram, setSelectedProgram] =
    useState<TrainingProgram | null>(null);

  const [expandedModule, setExpandedModule] = useState<number | null>(0);

  const closeModal = () => {
    setSelectedProgram(null);
    setExpandedModule(0);
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <section className="mb-6">
      {/* SECTION HEADER */}

      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Training Programs
        </h2>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          KGM training programs and learning levels
        </p>
      </div>

      {/* PROGRAM GRID */}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {programs.map((program) => {
          const Icon = program.icon;

          const traineeCount = trainees.filter(
            (trainee) => trainee.level === program.level,
          ).length;

          return (
            <div
              key={program.level}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-700 dark:bg-gray-900"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${program.iconBackground}`}
                >
                  <Icon size={22} className={program.iconColor} />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                      {program.level}
                    </h3>

                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Active
                    </span>
                  </div>

                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                    {program.title}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-gray-400">
                {program.description}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <div className="flex items-center gap-2">
                    <Users
                      size={16}
                      className="text-gray-400 dark:text-gray-500"
                    />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Trainees
                    </span>
                  </div>

                  <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {traineeCount}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <div className="flex items-center gap-2">
                    <Clock3
                      size={16}
                      className="text-gray-400 dark:text-gray-500"
                    />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Duration
                    </span>
                  </div>

                  <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {program.duration}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setExpandedModule(0);
                  setSelectedProgram(program);
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4f3d75] focus:outline-none focus:ring-2 focus:ring-[#5F4A8B] focus:ring-offset-2"
              >
                <BookOpen size={16} />
                View {program.level}
              </button>
            </div>
          );
        })}
      </div>

      {/* PROGRAM DETAILS MODAL */}

      {selectedProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="program-modal-title"
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900"
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="flex items-start justify-between gap-4 border-b border-gray-200 p-5 dark:border-gray-700 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#5F4A8B]/10">
                  <BookOpen size={24} className="text-[#5F4A8B]" />
                </div>

                <div>
                  <p className="text-sm font-medium text-[#5F4A8B]">
                    {selectedProgram.level}
                  </p>

                  <h2
                    id="program-modal-title"
                    className="mt-1 text-xl font-bold text-gray-900 dark:text-white"
                  >
                    {selectedProgram.title}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {selectedProgram.duration} · {selectedProgram.modules}{" "}
                    modules
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close program details"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL CONTENT */}

            <div className="space-y-6 overflow-y-auto p-5 sm:p-6">
              <section>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Program Overview
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {selectedProgram.description}
                </p>
              </section>

              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Target size={18} className="text-[#5F4A8B]" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Learning Objectives
                  </h3>
                </div>

                <ul className="space-y-2">
                  {selectedProgram.objectives.map((objective) => (
                    <li
                      key={objective}
                      className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-green-600"
                      />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <div className="mb-3 flex items-center gap-2">
                  <BookOpen size={18} className="text-[#5F4A8B]" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Curriculum
                  </h3>
                </div>

                <div className="space-y-2">
                  {selectedProgram.curriculum.map((module, index) => (
                    <div
                      key={module.title}
                      className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedModule(
                            expandedModule === index ? null : index,
                          )
                        }
                        aria-expanded={expandedModule === index}
                        className="flex w-full items-center justify-between gap-3 p-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {module.title}
                        </span>

                        <span className="text-lg text-gray-400">
                          {expandedModule === index ? "−" : "+"}
                        </span>
                      </button>

                      {expandedModule === index && (
                        <ul className="space-y-2 border-t border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/60">
                          {module.topics.map((topic) => (
                            <li
                              key={topic}
                              className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300"
                            >
                              <span className="text-[#5F4A8B]">•</span>
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Users size={18} className="text-[#5F4A8B]" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Registered Trainees
                  </h3>
                </div>

                {(() => {
                  const levelTrainees = trainees.filter(
                    (trainee) => trainee.level === selectedProgram.level,
                  );

                  if (levelTrainees.length === 0) {
                    return (
                      <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                        No trainees are currently registered for this level.
                      </p>
                    );
                  }

                  return (
                    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                          <tr>
                            <th className="px-3 py-3 font-medium">Name</th>
                            <th className="px-3 py-3 font-medium">Cohort</th>
                            <th className="px-3 py-3 font-medium">Status</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          {levelTrainees.map((trainee) => (
                            <tr key={trainee.id}>
                              <td className="px-3 py-3 font-medium text-gray-900 dark:text-white">
                                {trainee.name}
                              </td>
                              <td className="px-3 py-3 text-gray-600 dark:text-gray-300">
                                {trainee.cohort}
                              </td>
                              <td className="px-3 py-3">
                                <span className="inline-flex rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                  {trainee.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </section>

              <div className="flex items-center gap-2 rounded-lg bg-[#5F4A8B]/5 p-3 text-sm text-gray-600 dark:text-gray-300">
                <CalendarDays size={18} className="shrink-0 text-[#5F4A8B]" />
                <span>
                  Program duration: {selectedProgram.duration}. Curriculum
                  details are sample content and can be customized to KGM's
                  approved training materials.
                </span>
              </div>
            </div>

            {/* MODAL FOOTER */}

            <div className="flex justify-end border-t border-gray-200 p-4 dark:border-gray-700">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default TrainingPrograms;
