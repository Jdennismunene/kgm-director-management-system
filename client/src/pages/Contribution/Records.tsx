import {
  Download,
  Search,
  Wallet,
  HandCoins,
  Users,
  Clock,
  CheckCircle,
  CalendarDays,
  Filter,
  FileText,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { useMemo, useState } from "react";

import { useWelfare, type WelfareCase } from "../../context/WelfareContext";

// =====================================================
// TYPES
// =====================================================

type WelfareStatus = "Pending" | "Approved" | "Declined" | "Completed";

type AssistanceRecord = {
  id: string;
  caseNumber: string;
  memberName: string;
  branch: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
};

// =====================================================
// HELPERS
// =====================================================

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const statusStyles: Record<WelfareStatus, string> = {
  Pending:
    "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20",
  Approved:
    "bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20",
  Declined:
    "bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20",
  Completed:
    "bg-green-50 text-green-700 ring-1 ring-green-200 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20",
};

const branches = [
  "Main Church",
  "Shiloh Worship Center",
  "Ukombozi Restoration Center",
];

const inputStyles =
  "w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#5F4A8B] focus:ring-2 focus:ring-[#5F4A8B]/10 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-purple-400";

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function Records() {
  // Shared welfare data
  const { welfareCases } = useWelfare();

  const [activeTab, setActiveTab] = useState<
    "Overview" | "Case Records" | "Assistance History"
  >("Overview");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // =====================================================
  // CASE RECORDS
  // =====================================================

  const cases = useMemo<WelfareCase[]>(() => {
    return welfareCases;
  }, [welfareCases]);

  // =====================================================
  // ASSISTANCE TRANSACTIONS
  // Extract transactions from each welfare case
  // =====================================================

  const assistance = useMemo<AssistanceRecord[]>(() => {
    return welfareCases.flatMap((welfareCase) =>
      welfareCase.assistanceRecords.map((record) => ({
        id: record.id,
        caseNumber: welfareCase.caseNumber,
        memberName: welfareCase.memberName,
        branch: welfareCase.branch,
        amount: record.amount,
        date: record.date,
        method: record.method,
        reference: record.reference,
      })),
    );
  }, [welfareCases]);

  // =====================================================
  // SUMMARY CALCULATIONS
  // =====================================================

  const totalRequested = cases.reduce(
    (sum, item) => sum + item.requestedAmount,
    0,
  );

  const totalApproved = cases.reduce(
    (sum, item) => sum + item.approvedAmount,
    0,
  );

  const totalDisbursed = cases.reduce((sum, item) => sum + item.amountGiven, 0);

  const outstandingBalance = cases.reduce(
    (sum, item) => sum + Math.max(0, item.approvedAmount - item.amountGiven),
    0,
  );

  const completedCases = cases.filter(
    (item) => item.status === "Completed",
  ).length;

  const pendingCases = cases.filter((item) => item.status === "Pending").length;

  // =====================================================
  // FILTERING
  // =====================================================

  const filteredCases = useMemo(() => {
    return cases.filter((item) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        item.memberName.toLowerCase().includes(search) ||
        item.caseNumber.toLowerCase().includes(search) ||
        item.reason.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesBranch =
        branchFilter === "All" || item.branch === branchFilter;

      const matchesStart = !startDate || item.dateRegistered >= startDate;
      const matchesEnd = !endDate || item.dateRegistered <= endDate;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesBranch &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [cases, searchTerm, statusFilter, branchFilter, startDate, endDate]);

  const filteredAssistance = useMemo(() => {
    return assistance.filter((item) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        item.memberName.toLowerCase().includes(search) ||
        item.caseNumber.toLowerCase().includes(search) ||
        item.reference.toLowerCase().includes(search);

      const matchesBranch =
        branchFilter === "All" || item.branch === branchFilter;

      const matchesStart = !startDate || item.date >= startDate;
      const matchesEnd = !endDate || item.date <= endDate;

      return matchesSearch && matchesBranch && matchesStart && matchesEnd;
    });
  }, [assistance, searchTerm, branchFilter, startDate, endDate]);

  // =====================================================
  // FILTER RESET
  // =====================================================

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setBranchFilter("All");
    setStartDate("");
    setEndDate("");
  };

  // =====================================================
  // CSV EXPORT
  // =====================================================

  const downloadCSV = (
    filename: string,
    headers: string[],
    rows: (string | number)[][],
  ) => {
    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const exportCases = () => {
    const headers = [
      "Case Number",
      "Member",
      "Branch",
      "Reason",
      "Requested Amount",
      "Approved Amount",
      "Amount Given",
      "Outstanding Balance",
      "Status",
      "Date Registered",
    ];

    const rows = filteredCases.map((item) => [
      item.caseNumber,
      item.memberName,
      item.branch,
      item.reason,
      item.requestedAmount,
      item.approvedAmount,
      item.amountGiven,
      Math.max(0, item.approvedAmount - item.amountGiven),
      item.status,
      item.dateRegistered,
    ]);

    downloadCSV("welfare-case-records.csv", headers, rows);
  };

  const exportAssistance = () => {
    const headers = [
      "Case Number",
      "Member",
      "Branch",
      "Amount",
      "Date",
      "Payment Method",
      "Reference",
    ];

    const rows = filteredAssistance.map((item) => [
      item.caseNumber,
      item.memberName,
      item.branch,
      item.amount,
      item.date,
      item.method,
      item.reference,
    ]);

    downloadCSV("welfare-assistance-history.csv", headers, rows);
  };

  const handleExport = () => {
    if (activeTab === "Assistance History") {
      exportAssistance();
    } else {
      exportCases();
    }
  };

  // =====================================================
  // SUMMARY CARDS
  // =====================================================

  const summaryCards = [
    {
      label: "Total Requested",
      value: formatCurrency(totalRequested),
      description: "Total welfare applications",
      icon: Wallet,
      iconStyle:
        "bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
      accent: "border-l-purple-500",
    },
    {
      label: "Total Approved",
      value: formatCurrency(totalApproved),
      description: "Approved welfare support",
      icon: CheckCircle,
      iconStyle:
        "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
      accent: "border-l-blue-500",
    },
    {
      label: "Total Disbursed",
      value: formatCurrency(totalDisbursed),
      description: "Assistance already given",
      icon: HandCoins,
      iconStyle:
        "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
      accent: "border-l-green-500",
    },
    {
      label: "Outstanding Balance",
      value: formatCurrency(outstandingBalance),
      description: "Approved amount remaining",
      icon: Clock,
      iconStyle:
        "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
      accent: "border-l-amber-500",
    },
  ];

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="mx-5 mt-4 min-h-screen space-y-6 bg-gray-50/60 pb-10 dark:bg-gray-950">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[#5F4A8B]/10 p-3 text-[#5F4A8B] dark:bg-purple-500/10 dark:text-purple-400">
            <FileText size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-2xl">
              Records & Reports
            </h1>

            <p className="mt-1 max-w-xl text-sm text-gray-500 dark:text-gray-400">
              Monitor welfare applications, financial assistance and
              disbursement activities across church branches.
            </p>
          </div>
        </div>

        <button
          onClick={handleExport}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5F4A8B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4d3b72] active:scale-[0.98] sm:w-auto"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* TABS */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex min-w-max gap-1">
          {(["Overview", "Case Records", "Assistance History"] as const).map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-4 py-3 text-sm font-semibold transition sm:px-6 ${
                  activeTab === tab
                    ? "bg-[#5F4A8B] text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ),
          )}
        </div>
      </div>

      {/* OVERVIEW */}
      {activeTab === "Overview" && (
        <>
          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className={`rounded-xl border border-l-4 border-gray-200 ${card.accent} bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        {card.label}
                      </p>

                      <h2 className="mt-3 wrap-break-words text-xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-2xl">
                        {card.value}
                      </h2>

                      <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                        {card.description}
                      </p>
                    </div>

                    <div
                      className={`shrink-0 rounded-xl p-3 ${card.iconStyle}`}
                    >
                      <Icon size={22} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* STATUS AND ACTIVITY */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {/* CASE STATUS */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">
                    Cases by Status
                  </h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Distribution of registered welfare cases.
                  </p>
                </div>

                <div className="rounded-lg bg-[#5F4A8B]/10 p-2.5 text-[#5F4A8B] dark:text-purple-400">
                  <TrendingUp size={20} />
                </div>
              </div>

              <div className="mt-7 space-y-5">
                {(
                  [
                    "Pending",
                    "Approved",
                    "Declined",
                    "Completed",
                  ] as WelfareStatus[]
                ).map((status) => {
                  const count = cases.filter(
                    (item) => item.status === status,
                  ).length;

                  const percentage =
                    cases.length > 0 ? (count / cases.length) * 100 : 0;

                  const barColors: Record<WelfareStatus, string> = {
                    Pending: "bg-amber-500",
                    Approved: "bg-blue-500",
                    Declined: "bg-red-500",
                    Completed: "bg-green-500",
                  };

                  return (
                    <div key={status}>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${barColors[status]}`}
                          />

                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {status}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">
                            {percentage.toFixed(0)}%
                          </span>

                          <span className="min-w-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                            {count}
                          </span>
                        </div>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColors[status]}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* WELFARE ACTIVITY */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">
                    Welfare Activity
                  </h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Current welfare programme statistics.
                  </p>
                </div>

                <div className="rounded-lg bg-[#5F4A8B]/10 p-2.5 text-[#5F4A8B] dark:text-purple-400">
                  <HandCoins size={20} />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    label: "Registered Cases",
                    value: cases.length,
                    icon: Users,
                    color:
                      "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
                  },
                  {
                    label: "Pending Applications",
                    value: pendingCases,
                    icon: Clock,
                    color:
                      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
                  },
                  {
                    label: "Fully Assisted",
                    value: completedCases,
                    icon: CheckCircle,
                    color:
                      "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
                  },
                  {
                    label: "Transactions",
                    value: assistance.length,
                    icon: HandCoins,
                    color:
                      "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/50"
                    >
                      <div className={`rounded-lg p-2.5 ${item.color}`}>
                        <Icon size={19} />
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.label}
                        </p>

                        <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RECENT ASSISTANCE */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-col gap-3 border-b border-gray-100 p-5 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">
                  Recent Assistance Transactions
                </h2>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Latest welfare support disbursements.
                </p>
              </div>

              <button
                onClick={() => setActiveTab("Assistance History")}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#5F4A8B] transition hover:text-[#49366f] dark:text-purple-400 dark:hover:text-purple-300"
              >
                View all
                <ArrowUpRight size={16} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-162.5 text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Member</th>
                    <th className="px-5 py-4">Case Number</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {[...assistance]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .slice(0, 5)
                    .map((item) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900 dark:text-white">
                          {item.memberName}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-medium text-[#5F4A8B] dark:text-purple-400">
                          {item.caseNumber}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-green-700 dark:text-green-400">
                          {formatCurrency(item.amount)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                          {item.method}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                          {formatDate(item.date)}
                        </td>
                      </tr>
                    ))}

                  {assistance.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        No assistance transactions have been recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* FILTERS */}
      {activeTab !== "Overview" && (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={17} className="text-[#5F4A8B] dark:text-purple-400" />

            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-200">
              Filter Records
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <div className="relative xl:col-span-2">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search member, case number..."
                className={`${inputStyles} pl-10`}
              />
            </div>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className={inputStyles}
            >
              <option value="All">All Branches</option>

              {branches.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>

            {activeTab === "Case Records" ? (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={inputStyles}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Declined">Declined</option>
                <option value="Completed">Completed</option>
              </select>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 dark:border-gray-700 dark:bg-gray-800">
                <CalendarDays size={17} className="shrink-0 text-gray-400" />

                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Date range
                </span>
              </div>
            )}

            <div className="flex min-w-0 items-center gap-2 sm:col-span-2 xl:col-span-1">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`${inputStyles} min-w-0 px-2 text-xs`}
                title="Start date"
              />

              <span className="text-gray-400">-</span>

              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className={`${inputStyles} min-w-0 px-2 text-xs`}
                title="End date"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {activeTab === "Case Records"
                ? `${filteredCases.length} case records found`
                : `${filteredAssistance.length} assistance records found`}
            </p>

            <button
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#5F4A8B] hover:underline dark:text-purple-400"
            >
              <RefreshCw size={13} />
              Clear filters
            </button>
          </div>
        </div>
      )}

      {/* CASE RECORDS */}
      {activeTab === "Case Records" && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="border-b border-gray-100 p-5 dark:border-gray-800">
            <h2 className="font-bold text-gray-900 dark:text-white">
              Welfare Case Records
            </h2>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Detailed record of all registered welfare applications.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-262.5 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-4">Case Number</th>
                  <th className="px-5 py-4">Member</th>
                  <th className="px-5 py-4">Branch</th>
                  <th className="px-5 py-4">Requested</th>
                  <th className="px-5 py-4">Approved</th>
                  <th className="px-5 py-4">Given</th>
                  <th className="px-5 py-4">Balance</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredCases.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-bold text-[#5F4A8B] dark:text-purple-400">
                      {item.caseNumber}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900 dark:text-white">
                      {item.memberName}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                      {item.branch}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-700 dark:text-gray-300">
                      {formatCurrency(item.requestedAmount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-700 dark:text-gray-300">
                      {formatCurrency(item.approvedAmount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-green-700 dark:text-green-400">
                      {formatCurrency(item.amountGiven)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium text-amber-700 dark:text-amber-400">
                      {formatCurrency(
                        Math.max(0, item.approvedAmount - item.amountGiven),
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                      {formatDate(item.dateRegistered)}
                    </td>
                  </tr>
                ))}

                {filteredCases.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-5 py-16 text-center text-gray-500 dark:text-gray-400"
                    >
                      <FileText
                        size={30}
                        className="mx-auto mb-3 text-gray-300 dark:text-gray-600"
                      />

                      <p className="font-medium">No welfare records found</p>

                      <p className="mt-1 text-xs">
                        Try adjusting your search or filters.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ASSISTANCE HISTORY */}
      {activeTab === "Assistance History" && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="border-b border-gray-100 p-5 dark:border-gray-800">
            <h2 className="font-bold text-gray-900 dark:text-white">
              Assistance Transaction History
            </h2>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Complete history of welfare funds disbursed to members.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-4">Case Number</th>
                  <th className="px-5 py-4">Member</th>
                  <th className="px-5 py-4">Branch</th>
                  <th className="px-5 py-4">Amount Given</th>
                  <th className="px-5 py-4">Payment Method</th>
                  <th className="px-5 py-4">Reference</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredAssistance.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-bold text-[#5F4A8B] dark:text-purple-400">
                      {item.caseNumber}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900 dark:text-white">
                      {item.memberName}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                      {item.branch}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-bold text-green-700 dark:text-green-400">
                      {formatCurrency(item.amount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-700 dark:text-gray-300">
                      {item.method}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                      {item.reference || "—"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                      {formatDate(item.date)}
                    </td>
                  </tr>
                ))}

                {filteredAssistance.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-16 text-center text-gray-500 dark:text-gray-400"
                    >
                      <HandCoins
                        size={30}
                        className="mx-auto mb-3 text-gray-300 dark:text-gray-600"
                      />

                      <p className="font-medium">
                        No assistance transactions found
                      </p>

                      <p className="mt-1 text-xs">
                        Try adjusting your search or filters.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
