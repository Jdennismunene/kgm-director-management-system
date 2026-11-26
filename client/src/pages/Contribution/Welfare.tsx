
import {
  HeartHandshake,
  Users,
  Wallet,
  Clock,
  Search,
  Plus,
  Eye,
  X,
  Pencil,
  HandCoins,
  CreditCard,
  FileText,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  useWelfare,
  type AssistanceRecord,
  type WelfareCase,
} from "../../context/WelfareContext";

import RegisterWelfareCaseModal, {
  type WelfareCaseForm,
} from "../../components/Welfare/RegisterWelfareCaseModal";

import RecordWelfareAssistanceModal, {
  type WelfareAssistanceForm,
} from "../../components/Welfare/RecordWelfareAssistanceModal";

// =====================================================
// STATUS TYPE
// =====================================================

type StatusFilter = "All" | "Pending" | "Approved" | "Declined" | "Completed";

// =====================================================
// MAIN WELFARE PAGE
// =====================================================

export default function Welfare() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [editingCase, setEditingCase] = useState<WelfareCase | null>(null);
  const [selectedCase, setSelectedCase] = useState<WelfareCase | null>(null);
  const [assistanceCase, setAssistanceCase] = useState<WelfareCase | null>(
    null,
  );

  // Shared welfare data
  const { welfareCases, setWelfareCases } = useWelfare();

  // =====================================================
  // REGISTER CASE
  // =====================================================

  const handleRegisterCase = (data: WelfareCaseForm) => {
    const newCase: WelfareCase = {
      ...data,
      id: crypto.randomUUID(),
      caseNumber: `WEL-${Date.now().toString().slice(-6)}`,
      dateRegistered: new Date().toISOString().split("T")[0],
      amountGiven: 0,
      assistanceRecords: [],
    };

    setWelfareCases((previous) => [newCase, ...previous]);
    setShowRegisterModal(false);
  };

  // =====================================================
  // UPDATE WELFARE CASE
  // =====================================================

  const handleUpdateCase = (data: WelfareCaseForm) => {
    if (!editingCase) return;

    if (data.approvedAmount < editingCase.amountGiven) {
      window.alert(
        "The approved amount cannot be less than the assistance already given.",
      );
      return;
    }

    const updatedCase: WelfareCase = {
      ...editingCase,
      ...data,
      status:
        editingCase.amountGiven > 0 &&
        editingCase.amountGiven >= data.approvedAmount
          ? "Completed"
          : data.status,
    };

    setWelfareCases((previous) =>
      previous.map((item) => (item.id === editingCase.id ? updatedCase : item)),
    );

    setSelectedCase((previous) =>
      previous?.id === editingCase.id ? updatedCase : previous,
    );

    setEditingCase(null);
  };

  // =====================================================
  // RECORD ASSISTANCE GIVEN
  // =====================================================

  const handleRecordAssistance = (data: WelfareAssistanceForm) => {
    if (!assistanceCase) return;

    const remainingBalance =
      assistanceCase.approvedAmount - assistanceCase.amountGiven;

    if (assistanceCase.status !== "Approved" || remainingBalance <= 0) {
      window.alert("This case is not eligible for additional assistance.");
      return;
    }

    if (data.amount <= 0 || data.amount > remainingBalance) {
      window.alert(
        "The amount entered exceeds the remaining approved balance.",
      );
      return;
    }

    const newRecord: AssistanceRecord = {
      ...data,
      id: crypto.randomUUID(),
    };

    const newAmountGiven = assistanceCase.amountGiven + data.amount;

    const updatedCase: WelfareCase = {
      ...assistanceCase,
      amountGiven: newAmountGiven,
      assistanceRecords: [...assistanceCase.assistanceRecords, newRecord],
      status:
        newAmountGiven >= assistanceCase.approvedAmount
          ? "Completed"
          : "Approved",
    };

    setWelfareCases((previous) =>
      previous.map((item) =>
        item.id === assistanceCase.id ? updatedCase : item,
      ),
    );

    setSelectedCase(updatedCase);
    setAssistanceCase(null);
  };

  // =====================================================
  // SUMMARY CALCULATIONS
  // =====================================================

  const totalCases = welfareCases.length;

  const pendingCases = welfareCases.filter(
    (item) => item.status === "Pending",
  ).length;

  const approvedAmount = welfareCases
    .filter((item) => item.status !== "Declined")
    .reduce((total, item) => total + item.approvedAmount, 0);

  const totalAssistanceGiven = welfareCases.reduce(
    (total, item) => total + item.amountGiven,
    0,
  );

  const membersAssisted = new Set(
    welfareCases
      .filter((item) => item.amountGiven > 0)
      .map((item) => item.memberName.toLowerCase()),
  ).size;

  // =====================================================
  // SEARCH AND STATUS FILTER
  // =====================================================

  const filteredCases = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return welfareCases.filter((item) => {
      const matchesSearch =
        item.memberName.toLowerCase().includes(search) ||
        item.branch.toLowerCase().includes(search) ||
        item.caseNumber.toLowerCase().includes(search) ||
        item.reason.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [welfareCases, searchTerm, statusFilter]);

  // =====================================================
  // HELPERS
  // =====================================================

  const formatCurrency = (amount: number) =>
    `KES ${amount.toLocaleString("en-KE")}`;

  const getRemainingBalance = (item: WelfareCase) =>
    Math.max(0, item.approvedAmount - item.amountGiven);

  const getStatusStyle = (status: WelfareCase["status"]) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";

      case "Approved":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";

      case "Declined":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

      case "Completed":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const statusOptions: StatusFilter[] = [
    "All",
    "Pending",
    "Approved",
    "Declined",
    "Completed",
  ];

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 dark:bg-gray-950 md:p-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-[#5F4A8B] dark:bg-purple-900/30">
            <HeartHandshake size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welfare Management
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage and support members in need of assistance.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowRegisterModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#5F4A8B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4d3b72]"
        >
          <Plus size={18} />
          Register Welfare Case
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Cases"
          value={totalCases.toString()}
          description="All registered welfare cases"
          icon={<HeartHandshake size={22} />}
        />

        <SummaryCard
          title="Pending Cases"
          value={pendingCases.toString()}
          description="Awaiting review"
          icon={<Clock size={22} />}
        />

        <SummaryCard
          title="Approved Amount"
          value={formatCurrency(approvedAmount)}
          description="Total approved assistance"
          icon={<Wallet size={22} />}
        />

        <SummaryCard
          title="Members Assisted"
          value={membersAssisted.toString()}
          description={`Total given: ${formatCurrency(totalAssistanceGiven)}`}
          icon={<Users size={22} />}
        />
      </div>

      {/* WELFARE CASES */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        {/* SECTION HEADER */}
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Welfare Cases
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View and manage registered assistance requests.
          </p>
        </div>

        {/* SEARCH */}
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search member, branch or case..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#5F4A8B] focus:ring-2 focus:ring-[#5F4A8B]/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {filteredCases.length}
            </span>{" "}
            of {totalCases} cases
          </p>
        </div>

        {/* STATUS FILTERS */}
        <div className="mb-5 flex flex-wrap gap-2">
          {statusOptions.map((status) => {
            const count =
              status === "All"
                ? welfareCases.length
                : welfareCases.filter((item) => item.status === status).length;

            const active = statusFilter === status;

            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#5F4A8B] text-white shadow-sm"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-purple-50 hover:text-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                {status}

                <span
                  className={`ml-2 rounded-lg px-2 py-0.5 text-xs ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-225 text-left">
            <thead>
              <tr className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-700 dark:text-gray-400">
                <th className="px-4 py-4 font-semibold">Case / Member</th>
                <th className="px-4 py-4 font-semibold">Branch</th>
                <th className="px-4 py-4 font-semibold">Requested</th>
                <th className="px-4 py-4 font-semibold">Approved</th>
                <th className="px-4 py-4 font-semibold">Given</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-4 py-4 font-semibold">Date</th>
                <th className="px-4 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredCases.map((item) => (
                <tr
                  key={item.id}
                  className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <td className="px-4 py-4">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {item.memberName}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.caseNumber}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {item.branch}
                  </td>

                  <td className="px-4 py-4 text-sm font-medium text-gray-800 dark:text-gray-200">
                    {formatCurrency(item.requestedAmount)}
                  </td>

                  <td className="px-4 py-4 text-sm font-medium text-gray-800 dark:text-gray-200">
                    {formatCurrency(item.approvedAmount)}
                  </td>

                  <td className="px-4 py-4 text-sm font-medium text-gray-800 dark:text-gray-200">
                    {formatCurrency(item.amountGiven)}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                        item.status,
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {item.dateRegistered}
                  </td>

                  <td className="px-4 py-4 text-right">
                    <button
                      onClick={() => setSelectedCase(item)}
                      className="rounded-lg p-2 text-[#5F4A8B] transition hover:bg-purple-50 dark:hover:bg-purple-900/20"
                      title="View case"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <div className="mx-auto mb-3 w-fit rounded-full bg-purple-100 p-4 text-[#5F4A8B] dark:bg-purple-900/30">
                      <HeartHandshake size={28} />
                    </div>

                    <p className="font-semibold text-gray-800 dark:text-white">
                      {searchTerm || statusFilter !== "All"
                        ? "No matching welfare cases"
                        : "No welfare cases yet"}
                    </p>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      Adjust your filters or register a new welfare case.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* REGISTER MODAL */}
      {showRegisterModal && (
        <RegisterWelfareCaseModal
          onClose={() => setShowRegisterModal(false)}
          onSubmit={handleRegisterCase}
        />
      )}

      {/* EDIT MODAL */}
      {editingCase && (
        <RegisterWelfareCaseModal
          initialData={editingCase}
          isEditing
          onClose={() => setEditingCase(null)}
          onSubmit={handleUpdateCase}
        />
      )}

      {/* RECORD ASSISTANCE MODAL */}
      {assistanceCase && (
        <RecordWelfareAssistanceModal
          memberName={assistanceCase.memberName}
          approvedAmount={assistanceCase.approvedAmount}
          amountGiven={assistanceCase.amountGiven}
          onClose={() => setAssistanceCase(null)}
          onSubmit={handleRecordAssistance}
        />
      )}

      {/* CASE DETAILS MODAL */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl dark:bg-gray-900">
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Welfare Case Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedCase.caseNumber}
                </p>
              </div>

              <button
                onClick={() => setSelectedCase(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            {/* DETAILS */}
            <div className="space-y-5 p-6">
              <DetailRow
                label="Member Name"
                value={selectedCase.memberName}
              />

              <DetailRow
                label="Church Branch"
                value={selectedCase.branch}
              />

              <DetailRow label="Reason" value={selectedCase.reason} />

              <DetailRow
                label="Requested Amount"
                value={formatCurrency(selectedCase.requestedAmount)}
              />

              <DetailRow
                label="Approved Amount"
                value={formatCurrency(selectedCase.approvedAmount)}
              />

              <DetailRow
                label="Amount Given"
                value={formatCurrency(selectedCase.amountGiven)}
              />

              <DetailRow
                label="Remaining Balance"
                value={formatCurrency(getRemainingBalance(selectedCase))}
              />

              <DetailRow
                label="Date Registered"
                value={selectedCase.dateRegistered}
              />

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Status
                </span>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                    selectedCase.status,
                  )}`}
                >
                  {selectedCase.status}
                </span>
              </div>

              {/* ASSISTANCE PROGRESS */}
              {selectedCase.approvedAmount > 0 &&
                selectedCase.status !== "Declined" && (
                  <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">
                        Assistance Progress
                      </p>

                      <p className="text-sm font-semibold text-[#5F4A8B]">
                        {Math.min(
                          100,
                          Math.round(
                            (selectedCase.amountGiven /
                              selectedCase.approvedAmount) *
                              100,
                          ),
                        )}
                        %
                      </p>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                      <div
                        className="h-full rounded-full bg-[#5F4A8B] transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            (selectedCase.amountGiven /
                              selectedCase.approvedAmount) *
                              100,
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="mt-3 flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>
                        Given: {formatCurrency(selectedCase.amountGiven)}
                      </span>

                      <span>
                        Balance:{" "}
                        {formatCurrency(getRemainingBalance(selectedCase))}
                      </span>
                    </div>
                  </div>
                )}

              {/* ASSISTANCE HISTORY */}
              <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Assistance History
                    </h3>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {selectedCase.assistanceRecords.length} transaction(s)
                      recorded
                    </p>
                  </div>

                  <HandCoins size={22} className="text-[#5F4A8B]" />
                </div>

                {selectedCase.assistanceRecords.length > 0 ? (
                  <div className="space-y-3">
                    {selectedCase.assistanceRecords.map((record) => (
                      <div
                        key={record.id}
                        className="rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                      >
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {formatCurrency(record.amount)}
                            </p>

                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              {record.method} · {record.date}
                            </p>
                          </div>

                          <span className="w-fit rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            Recorded
                          </span>
                        </div>

                        {record.reference && (
                          <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                            <CreditCard size={14} />
                            Reference: {record.reference}
                          </div>
                        )}

                        {record.notes && (
                          <div className="mt-2 flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400">
                            <FileText size={14} className="mt-0.5 shrink-0" />
                            {record.notes}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-gray-50 py-8 text-center dark:bg-gray-800/50">
                    <Wallet size={26} className="mx-auto mb-2 text-gray-400" />

                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      No assistance recorded yet
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Recorded payments will appear here.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:justify-between">
              <button
                onClick={() => {
                  setEditingCase(selectedCase);
                  setSelectedCase(null);
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#5F4A8B] px-5 py-2.5 text-sm font-semibold text-[#5F4A8B] transition hover:bg-purple-50 dark:hover:bg-purple-900/20"
              >
                <Pencil size={16} />
                Edit Case
              </button>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                {selectedCase.status === "Approved" &&
                  getRemainingBalance(selectedCase) > 0 && (
                    <button
                      onClick={() => {
                        setAssistanceCase(selectedCase);
                        setSelectedCase(null);
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                    >
                      <HandCoins size={17} />
                      Record Assistance
                    </button>
                  )}

                <button
                  onClick={() => setSelectedCase(null)}
                  className="rounded-xl bg-[#5F4A8B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4d3b72]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================
// SUMMARY CARD
// =====================================================

interface SummaryCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}

function SummaryCard({ title, value, description, icon }: SummaryCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {title}
        </p>

        <div className="rounded-xl bg-purple-100 p-2.5 text-[#5F4A8B] dark:bg-purple-900/30">
          {icon}
        </div>
      </div>

      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </h3>

      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}

// =====================================================
// DETAIL ROW
// =====================================================

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 pb-3 dark:border-gray-800 sm:flex-row sm:items-start sm:justify-between">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>

      <span className="text-sm font-semibold text-gray-900 dark:text-white sm:max-w-[65%] sm:text-right">
        {value}
      </span>
    </div>
  );
}
