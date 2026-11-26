import { useState, type FormEvent } from "react";
import {
  BookOpen,
  Download,
  FileText,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  AlertTriangle,
} from "lucide-react";
import type { TrainingManual } from "../../pages/Training/Training";

// =====================================================
// PROPS
// =====================================================

interface TrainingManualsProps {
  manuals: TrainingManual[];
  onAdd: (manual: Omit<TrainingManual, "id">) => void;
  onEdit: (manual: TrainingManual) => void;
  onDelete: (manualId: string) => void;
}

// =====================================================
// FORM TYPE
// =====================================================

type ManualFormData = Omit<TrainingManual, "id">;

const emptyForm: ManualFormData = {
  title: "",
  level: "Level 1",
  modules: 1,
  edition: "2026 Edition",
  description: "",
};

// =====================================================
// COMPONENT
// =====================================================

function TrainingManuals({
  manuals,
  onAdd,
  onEdit,
  onDelete,
}: TrainingManualsProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingManual, setEditingManual] = useState<TrainingManual | null>(
    null,
  );
  const [manualToDelete, setManualToDelete] = useState<TrainingManual | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState<ManualFormData>(emptyForm);

  // ===================================================
  // OPEN ADD FORM
  // ===================================================

  const openAddForm = () => {
    setEditingManual(null);
    setFormData({ ...emptyForm });
    setShowForm(true);
  };

  // ===================================================
  // OPEN EDIT FORM
  // ===================================================

  const openEditForm = (manual: TrainingManual) => {
    setEditingManual(manual);

    setFormData({
      title: manual.title,
      level: manual.level,
      modules: manual.modules,
      edition: manual.edition,
      description: manual.description,
    });

    setShowForm(true);
  };

  // ===================================================
  // CLOSE FORM
  // ===================================================

  const closeForm = () => {
    setShowForm(false);
    setEditingManual(null);
    setFormData({ ...emptyForm });
  };

  // ===================================================
  // FORM SUBMISSION
  // ===================================================

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const manualData = {
      title: formData.title.trim(),
      level: formData.level,
      modules: Number(formData.modules),
      edition: formData.edition.trim(),
      description: formData.description.trim(),
    };

    if (
      !manualData.title ||
      !manualData.edition ||
      !manualData.description ||
      !Number.isInteger(manualData.modules) ||
      manualData.modules < 1
    ) {
      return;
    }

    if (editingManual) {
      onEdit({ ...manualData, id: editingManual.id });
    } else {
      onAdd(manualData);
    }

    closeForm();
  };

  // ===================================================
  // DELETE MANUAL
  // ===================================================

  const confirmDelete = () => {
    if (!manualToDelete) return;

    onDelete(manualToDelete.id);
    setManualToDelete(null);
  };

  // ===================================================
  // DOWNLOAD MANUAL SUMMARY
  // ===================================================

  const downloadManual = (manual: TrainingManual) => {
    const content = `
KGM SUNDAY SCHOOL MANAGEMENT SYSTEM
TRAINING MANUAL

Title: ${manual.title}
Level: ${manual.level}
Edition: ${manual.edition}
Number of Modules: ${manual.modules}

DESCRIPTION
-----------
${manual.description}

TRAINING MODULES
----------------
This document contains the registered summary for this
training manual. It does not contain the complete official
module content unless that content has been added separately.

KGM Sunday School Management System
`;

    const blob = new Blob([content.trim()], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const safeName = manual.title
      .trim()
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();

    link.href = url;
    link.download = `${safeName || "training-manual"}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // ===================================================
  // SEARCH AND GROUP MANUALS BY LEVEL
  // ===================================================

  const query = search.trim().toLowerCase();

  const levels = ["Level 1", "Level 2"];

  const manualsByLevel = levels.map((level) => ({
    level,
    manuals: manuals.filter(
      (manual) =>
        manual.level === level &&
        (manual.title.toLowerCase().includes(query) ||
          manual.level.toLowerCase().includes(query) ||
          manual.edition.toLowerCase().includes(query) ||
          manual.description.toLowerCase().includes(query)),
    ),
  }));

  const hasMatchingManuals = manualsByLevel.some(
    (group) => group.manuals.length > 0,
  );

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <section className="mb-6">
      {/* SECTION HEADER */}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Training Manuals
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage KGM training materials and learning resources.
          </p>
        </div>

        <button
          type="submit"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4f3d75] focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          <Plus size={18} />
          Add Training Manual
        </button>
      </div>

      {/* SEARCH */}

      <div className="mb-5">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search training manuals..."
            aria-label="Search training manuals"
            className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#5F4A8B] focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-purple-900/30"
          />
        </div>
      </div>

      {/* MANUALS ORGANIZED BY TRAINING LEVEL */}

      {!hasMatchingManuals ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900">
          <BookOpen size={34} className="mx-auto text-gray-400" />

          <h3 className="mt-3 font-semibold text-gray-800 dark:text-white">
            {manuals.length === 0
              ? "No training manuals yet"
              : "No matching manuals"}
          </h3>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {manuals.length === 0
              ? "Add a manual for Level 1 or Level 2 to get started."
              : "Try a different search term."}
          </p>

          <button
            type="button"
            onClick={openAddForm}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2 text-sm font-medium text-white hover:bg-[#4f3d75]"
          >
            <Plus size={16} />
            Add Training Manual
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {manualsByLevel.map((group) => (
            <section
              key={group.level}
              className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 dark:border-gray-700 dark:bg-gray-900/40 sm:p-5"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                    {group.level} Training
                  </h3>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Training manual and learning resources
                  </p>
                </div>

                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-[#5F4A8B] dark:bg-purple-900/40 dark:text-purple-300">
                  {group.manuals.length}{" "}
                  {group.manuals.length === 1 ? "Manual" : "Manuals"}
                </span>
              </div>

              {group.manuals.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 bg-white p-5 text-center dark:border-gray-700 dark:bg-gray-900">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No matching manuals for {group.level}.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {group.manuals.map((manual) => (
                    <div
                      key={manual.id}
                      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-700 dark:bg-gray-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                            <BookOpen
                              size={22}
                              className="text-[#5F4A8B] dark:text-purple-400"
                            />
                          </div>

                          <div className="min-w-0">
                            <h4 className="wrap-break-words text-base font-semibold text-gray-900 dark:text-white">
                              {manual.title}
                            </h4>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              {manual.edition}
                            </p>
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-gray-400">
                        {manual.description}
                      </p>

                      <div className="mt-4 flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-3 dark:bg-gray-800">
                        <FileText
                          size={17}
                          className="text-gray-400 dark:text-gray-500"
                        />

                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Training Modules
                        </span>

                        <span className="ml-auto text-sm font-semibold text-gray-900 dark:text-white">
                          {manual.modules}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadManual(manual)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#5F4A8B] px-3 py-2 text-sm font-medium text-[#5F4A8B] transition hover:bg-[#5F4A8B] hover:text-white dark:border-purple-400 dark:text-purple-300 dark:hover:bg-purple-500 dark:hover:text-white"
                        >
                          <Download size={16} />
                          Download Summary
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditForm(manual)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setManualToDelete(manual)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="manual-form-title"
            className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
          >
            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-900">
              <div>
                <h3
                  id="manual-form-title"
                  className="text-lg font-semibold text-gray-900 dark:text-white"
                >
                  {editingManual
                    ? "Edit Training Manual"
                    : "Add Training Manual"}
                </h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Enter the training resource details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="manual-title"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Manual Title *
                </label>

                <input
                  id="manual-title"
                  type="text"
                  required
                  maxLength={120}
                  value={formData.title}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      title: event.target.value,
                    })
                  }
                  placeholder="e.g. Level 1 Training Manual"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="manual-level"
                    className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Training Level *
                  </label>

                  <select
                    id="manual-level"
                    required
                    value={formData.level}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        level: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="Level 1">Level 1</option>
                    <option value="Level 2">Level 2</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="manual-modules"
                    className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Number of Modules *
                  </label>

                  <input
                    id="manual-modules"
                    type="number"
                    required
                    min={1}
                    max={100}
                    step={1}
                    value={formData.modules}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        modules: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="manual-edition"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Edition *
                </label>

                <input
                  id="manual-edition"
                  type="text"
                  required
                  maxLength={60}
                  value={formData.edition}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      edition: event.target.value,
                    })
                  }
                  placeholder="e.g. 2026 Edition"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="manual-description"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Description *
                </label>

                <textarea
                  id="manual-description"
                  required
                  rows={4}
                  maxLength={1000}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe the training topics covered in this manual..."
                  className="w-full resize-y rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {formData.description.length}/1000
                </p>
              </div>

              {/* FORM ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end dark:border-gray-800">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5F4A8B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#4f3d75]"
                >
                  {editingManual ? <Pencil size={16} /> : <Plus size={17} />}

                  {editingManual ? "Save Changes" : "Add Manual"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          DELETE CONFIRMATION
      ================================================= */}

      {manualToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-manual-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <AlertTriangle
                size={24}
                className="text-red-600 dark:text-red-400"
              />
            </div>

            <h3
              id="delete-manual-title"
              className="mt-4 text-lg font-semibold text-gray-900 dark:text-white"
            >
              Delete Training Manual?
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {manualToDelete.title}
              </span>
              ? This will remove it from the current training manuals list.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setManualToDelete(null)}
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
              >
                <Trash2 size={16} />
                Delete Manual
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default TrainingManuals;
