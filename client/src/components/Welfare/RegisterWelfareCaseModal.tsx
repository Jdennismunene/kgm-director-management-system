import { useState } from "react";
import { X, HeartHandshake } from "lucide-react";

export type WelfareStatus = "Pending" | "Approved" | "Declined" | "Completed";

export interface WelfareCaseForm {
  memberName: string;
  branch: string;
  reason: string;
  requestedAmount: number;
  approvedAmount: number;
  status: WelfareStatus;
}

interface RegisterWelfareCaseModalProps {
  onClose: () => void;
  onSubmit: (data: WelfareCaseForm) => void;
  initialData?: WelfareCaseForm;
  isEditing?: boolean;
}

const branches = [
  "Main Church",
  "Shiloh Worship Center",
  "Ukombozi Restoration Center",
];

export default function RegisterWelfareCaseModal({
  onClose,
  onSubmit,
  initialData,
  isEditing = false,
}: RegisterWelfareCaseModalProps) {
  const [memberName, setMemberName] = useState(initialData?.memberName ?? "");
  const [branch, setBranch] = useState(initialData?.branch ?? "");
  const [reason, setReason] = useState(initialData?.reason ?? "");

  const [requestedAmount, setRequestedAmount] = useState(
    initialData?.requestedAmount?.toString() ?? "",
  );

  const [approvedAmount, setApprovedAmount] = useState(
    initialData?.approvedAmount?.toString() ?? "",
  );

  const [status, setStatus] = useState<WelfareStatus>(
    initialData?.status ?? "Pending",
  );

  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const requested = Number(requestedAmount);
    const approved = Number(approvedAmount || 0);

    if (!memberName.trim() || !branch || !reason.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(requested) || requested <= 0) {
      setError("Enter a valid requested amount.");
      return;
    }

    if (!Number.isFinite(approved) || approved < 0) {
      setError("Enter a valid approved amount.");
      return;
    }

    if (approved > requested) {
      setError("Approved amount cannot exceed the requested amount.");
      return;
    }

    if ((status === "Approved" || status === "Completed") && approved <= 0) {
      setError("Enter an approved amount before approving this case.");
      return;
    }

    onSubmit({
      memberName: memberName.trim(),
      branch,
      reason: reason.trim(),
      requestedAmount: requested,
      approvedAmount: approved,
      status,
    });
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#5F4A8B] focus:ring-2 focus:ring-[#5F4A8B]/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="fixed inset-0 z-60 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/50 p-3 sm:items-center sm:p-5">
      <div className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900 sm:max-h-[calc(100dvh-2.5rem)]">
        {/* HEADER - STAYS VISIBLE */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800 sm:px-6 sm:py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-[#5F4A8B] dark:bg-purple-900/30">
              <HeartHandshake size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {isEditing ? "Edit Welfare Case" : "Register Welfare Case"}
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isEditing
                  ? "Update the assistance request and approval."
                  : "Enter the member's assistance details."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* SCROLLABLE FORM CONTENT */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Member Name *</label>
                <input
                  value={memberName}
                  onChange={(event) => setMemberName(event.target.value)}
                  placeholder="Enter member's full name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Church Branch *</label>
                <select
                  value={branch}
                  onChange={(event) => setBranch(event.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select branch</option>
                  {branches.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Reason for Assistance *</label>
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Describe why the member needs assistance..."
                  rows={4}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Requested Amount (KES) *</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={requestedAmount}
                  onChange={(event) => setRequestedAmount(event.target.value)}
                  placeholder="e.g. 15000"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Approved Amount (KES)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={approvedAmount}
                  onChange={(event) => setApprovedAmount(event.target.value)}
                  placeholder="Enter approved amount"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Case Status</label>
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as WelfareStatus)
                  }
                  className={inputClass}
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Declined">Declined</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400 md:col-span-2">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* FOOTER - ALWAYS ACCESSIBLE */}
          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[#5F4A8B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4d3b72]"
            >
              {isEditing ? "Save Changes" : "Register Case"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
