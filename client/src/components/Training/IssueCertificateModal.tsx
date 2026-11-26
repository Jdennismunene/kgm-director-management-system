import { Award, X } from "lucide-react";
import { useState } from "react";

// =====================================================
// CERTIFICATE TYPE
// =====================================================

export interface NewCertificate {
  id: string;
  certificateNumber: string;
  traineeName: string;
  traineeId: string;
  level: string;
  cohort: string;
  issueDate: string;
  status: "Issued" | "Pending";
}

// =====================================================
// COMPONENT PROPS
// =====================================================

interface IssueCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIssue: (certificate: NewCertificate) => void;
}

// =====================================================
// ISSUE CERTIFICATE MODAL
// =====================================================

function IssueCertificateModal({
  isOpen,
  onClose,
  onIssue,
}: IssueCertificateModalProps) {
  const [traineeName, setTraineeName] = useState("");
  const [traineeId, setTraineeId] = useState("");
  const [level, setLevel] = useState("Level 1");
  const [cohort, setCohort] = useState("");
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  // ===================================================
  // RESET FORM
  // ===================================================

  const resetForm = () => {
    setTraineeName("");
    setTraineeId("");
    setLevel("Level 1");
    setCohort("");
    setIssueDate(new Date().toISOString().split("T")[0]);
  };

  // ===================================================
  // CLOSE MODAL
  // ===================================================

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // ===================================================
  // ISSUE CERTIFICATE
  // ===================================================

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formattedDate = new Date(`${issueDate}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    );

    const certificate: NewCertificate = {
      id: `CERT-${Date.now()}`,
      certificateNumber: `KGM-CERT-${Date.now().toString().slice(-6)}`,
      traineeName: traineeName.trim(),
      traineeId: traineeId.trim(),
      level,
      cohort: cohort.trim(),
      issueDate: formattedDate,
      status: "Issued",
    };

    onIssue(certificate);

    resetForm();
    onClose();
  };

  // ===================================================
  // RENDER
  // ===================================================

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* MODAL HEADER */}

        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-[#5F4A8B] dark:bg-purple-900/30">
              <Award size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Issue Certificate
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Create a training certificate
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* MODAL FORM */}

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-6">
            {/* TRAINEE NAME */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Trainee Name
              </label>

              <input
                type="text"
                value={traineeName}
                onChange={(event) => setTraineeName(event.target.value)}
                placeholder="Enter trainee's full name"
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* TRAINEE ID */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Trainee Registration Number
              </label>

              <input
                type="text"
                value={traineeId}
                onChange={(event) => setTraineeId(event.target.value)}
                placeholder="e.g. KGM-TR-001"
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* TRAINING LEVEL */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Training Level
              </label>

              <select
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option>Level 1</option>
                <option>Level 2</option>
              </select>
            </div>

            {/* COHORT */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Training Cohort
              </label>

              <input
                type="text"
                value={cohort}
                onChange={(event) => setCohort(event.target.value)}
                placeholder="e.g. 2026 Cohort A"
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* ISSUE DATE */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Issue Date
              </label>

              <input
                type="date"
                value={issueDate}
                onChange={(event) => setIssueDate(event.target.value)}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          {/* MODAL FOOTER */}

          <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4f3d75]"
            >
              <Award size={18} />
              Issue Certificate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default IssueCertificateModal;
