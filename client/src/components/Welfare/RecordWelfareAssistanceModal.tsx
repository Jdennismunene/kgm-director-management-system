import { useState } from "react";
import { X, Wallet, CalendarDays, CreditCard, FileText } from "lucide-react";

export interface WelfareAssistanceForm {
  amount: number;
  date: string;
  method: "M-Pesa" | "Cash" | "Bank";
  reference: string;
  notes: string;
}

interface RecordWelfareAssistanceModalProps {
  memberName: string;
  approvedAmount: number;
  amountGiven: number;
  onClose: () => void;
  onSubmit: (data: WelfareAssistanceForm) => void;
}

const RecordWelfareAssistanceModal = ({
  memberName,
  approvedAmount,
  amountGiven,
  onClose,
  onSubmit,
}: RecordWelfareAssistanceModalProps) => {
  const remainingBalance = approvedAmount - amountGiven;

  const [formData, setFormData] = useState<WelfareAssistanceForm>({
    amount: 0,
    date: new Date().toISOString().split("T")[0],
    method: "M-Pesa",
    reference: "",
    notes: "",
  });

  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.amount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (formData.amount > remainingBalance) {
      setError(
        "The assistance amount cannot exceed the remaining approved balance.",
      );
      return;
    }

    if (!formData.date) {
      setError("Please select the assistance date.");
      return;
    }

    onSubmit(formData);
  };

  const updateField = <K extends keyof WelfareAssistanceForm>(
    field: K,
    value: WelfareAssistanceForm[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const formatCurrency = (amount: number) =>
    `KES ${amount.toLocaleString("en-KE")}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Record Assistance Given
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Record financial assistance issued to a member.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="rounded-lg bg-purple-50 p-4 dark:bg-purple-950/30">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Member
            </p>
            <p className="mt-1 font-semibold text-gray-900 dark:text-white">
              {memberName}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Approved Amount
                </p>
                <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(approvedAmount)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Remaining Balance
                </p>
                <p className="mt-1 font-semibold text-purple-700 dark:text-purple-400">
                  {formatCurrency(remainingBalance)}
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Amount Given (KES) *
            </label>
            <div className="relative">
              <Wallet
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="number"
                min="1"
                max={remainingBalance}
                value={formData.amount || ""}
                onChange={(e) => updateField("amount", Number(e.target.value))}
                placeholder="Enter amount given"
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Date Given *
            </label>
            <div className="relative">
              <CalendarDays
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="date"
                value={formData.date}
                onChange={(e) => updateField("date", e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Payment Method *
            </label>
            <div className="relative">
              <CreditCard
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={formData.method}
                onChange={(e) =>
                  updateField(
                    "method",
                    e.target.value as WelfareAssistanceForm["method"],
                  )
                }
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="M-Pesa">M-Pesa</option>
                <option value="Cash">Cash</option>
                <option value="Bank">Bank Transfer</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Transaction / Reference Number
            </label>
            <input
              type="text"
              value={formData.reference}
              onChange={(e) => updateField("reference", e.target.value)}
              placeholder="Enter transaction reference"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <FileText size={16} />
              Notes
            </label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Optional notes about this assistance..."
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-[#5F4A8B] px-5 py-2 text-sm font-medium text-white hover:bg-[#4d3b72]"
            >
              Record Assistance
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecordWelfareAssistanceModal;
