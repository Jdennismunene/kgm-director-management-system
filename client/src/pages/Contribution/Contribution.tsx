import {
  Users,
  Wallet,
  TrendingUp,
  AlertCircle,
  UserPlus,
  Search,
  Eye,
  X,
  CalendarDays,
  Church,
  ChevronDown,
  Plus,
  CheckCircle2,
  Receipt,
} from "lucide-react";
import { useState, type FormEvent } from "react";

// =====================================================
// TYPES
// =====================================================

type ChurchBranch =
  | "Main Church"
  | "Shiloh Worship Center"
  | "Ukombozi Restoration Center";

type PaymentMethod = "M-Pesa" | "Cash" | "Bank";

interface ContributionMember {
  id: string;
  memberId: string;
  fullName: string;
  phoneNumber: string;
  branch: ChurchBranch;
  registrationDate: string;
  expectedAmount: number;
  status: "Active" | "Inactive";
}

interface KittyPayment {
  id: string;
  memberId: string;
  month: string;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  reference: string;
}

type MemberForm = {
  fullName: string;
  phoneNumber: string;
  branch: ChurchBranch | "";
  registrationDate: string;
  expectedAmount: string;
};

type PaymentForm = {
  amount: string;
  paymentDate: string;
  method: PaymentMethod;
  reference: string;
};

// =====================================================
// CONSTANTS
// =====================================================

const BRANCHES: ChurchBranch[] = [
  "Main Church",
  "Shiloh Worship Center",
  "Ukombozi Restoration Center",
];

const PAYMENT_METHODS: PaymentMethod[] = ["M-Pesa", "Cash", "Bank"];

const today = new Date().toISOString().split("T")[0];
const currentMonth = today.slice(0, 7);

// =====================================================
// HELPERS
// =====================================================

const formatKES = (amount: number) =>
  `KES ${amount.toLocaleString("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const formatMonth = (month: string) => {
  if (!month) return "";

  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year, monthNumber - 1, 1).toLocaleDateString("en-KE", {
    month: "long",
    year: "numeric",
  });
};

// =====================================================
// COMPONENT
// =====================================================

export default function Contribution() {
  const [activeTab, setActiveTab] = useState<"registration" | "kitty">(
    "registration",
  );

  const [members, setMembers] = useState<ContributionMember[]>([]);
  const [payments, setPayments] = useState<KittyPayment[]>([]);

  const [searchMember, setSearchMember] = useState("");
  const [kittySearch, setKittySearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [selectedMember, setSelectedMember] =
    useState<ContributionMember | null>(null);

  const [paymentMember, setPaymentMember] = useState<ContributionMember | null>(
    null,
  );

  const [memberForm, setMemberForm] = useState<MemberForm>({
    fullName: "",
    phoneNumber: "",
    branch: "",
    registrationDate: today,
    expectedAmount: "",
  });

  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    amount: "",
    paymentDate: today,
    method: "M-Pesa",
    reference: "",
  });

  // =====================================================
  // REGISTER MEMBER
  // =====================================================

  const handleRegisterMember = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const expectedAmount = Number(memberForm.expectedAmount);

    if (
      !memberForm.fullName.trim() ||
      !memberForm.phoneNumber.trim() ||
      !memberForm.branch ||
      !memberForm.registrationDate ||
      !memberForm.expectedAmount.trim() ||
      !Number.isFinite(expectedAmount) ||
      expectedAmount <= 0
    ) {
      return;
    }

    const newMember: ContributionMember = {
      id: crypto.randomUUID(),
      memberId: `KGM-CONT-${String(members.length + 1).padStart(3, "0")}`,
      fullName: memberForm.fullName.trim(),
      phoneNumber: memberForm.phoneNumber.trim(),
      branch: memberForm.branch,
      registrationDate: new Date(
        `${memberForm.registrationDate}T00:00:00`,
      ).toLocaleDateString("en-GB"),
      expectedAmount,
      status: "Active",
    };

    setMembers((previousMembers) => [...previousMembers, newMember]);

    setMemberForm({
      fullName: "",
      phoneNumber: "",
      branch: "",
      registrationDate: today,
      expectedAmount: "",
    });

    setShowRegistrationModal(false);
  };

  // =====================================================
  // MEMBER SEARCH
  // =====================================================

  const filteredMembers = members.filter((member) => {
    const search = searchMember.toLowerCase();

    return (
      member.fullName.toLowerCase().includes(search) ||
      member.memberId.toLowerCase().includes(search) ||
      member.phoneNumber.toLowerCase().includes(search) ||
      member.branch.toLowerCase().includes(search)
    );
  });

  const activeMembers = members.filter((member) => member.status === "Active");

  // =====================================================
  // MONTHLY KITTY CALCULATIONS
  // =====================================================

  const activeKittyMembers = activeMembers;

  const monthlyPayments = payments.filter(
    (payment) => payment.month === selectedMonth,
  );

  const getMemberPaidAmount = (memberId: string) =>
    monthlyPayments
      .filter((payment) => payment.memberId === memberId)
      .reduce((total, payment) => total + payment.amount, 0);

  const expectedTotal = activeKittyMembers.reduce(
    (total, member) => total + member.expectedAmount,
    0,
  );

  const collectedTotal = monthlyPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  );

  const outstandingTotal = activeKittyMembers.reduce((total, member) => {
    const paid = getMemberPaidAmount(member.id);
    return total + Math.max(member.expectedAmount - paid, 0);
  }, 0);

  const overpaidTotal = activeKittyMembers.reduce((total, member) => {
    const paid = getMemberPaidAmount(member.id);
    return total + Math.max(paid - member.expectedAmount, 0);
  }, 0);

  const filteredKittyMembers = activeKittyMembers.filter((member) => {
    const search = kittySearch.toLowerCase();

    return (
      member.fullName.toLowerCase().includes(search) ||
      member.memberId.toLowerCase().includes(search) ||
      member.branch.toLowerCase().includes(search)
    );
  });

  // =====================================================
  // PAYMENT MODAL
  // =====================================================

  const openPaymentModal = (member: ContributionMember) => {
    setPaymentMember(member);

    const alreadyPaid = getMemberPaidAmount(member.id);
    const remaining = Math.max(member.expectedAmount - alreadyPaid, 0);

    setPaymentForm({
      amount: remaining > 0 ? remaining.toString() : "",
      paymentDate: today,
      method: "M-Pesa",
      reference: "",
    });

    setShowPaymentModal(true);
  };

  // =====================================================
  // RECORD PAYMENT
  // =====================================================

  const handleRecordPayment = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!paymentMember) return;

    const amount = Number(paymentForm.amount);

    if (
      !paymentForm.amount.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !paymentForm.paymentDate
    ) {
      return;
    }

    const newPayment: KittyPayment = {
      id: crypto.randomUUID(),
      memberId: paymentMember.id,
      month: selectedMonth,
      amount,
      paymentDate: paymentForm.paymentDate,
      method: paymentForm.method,
      reference: paymentForm.reference.trim(),
    };

    setPayments((previousPayments) => [...previousPayments, newPayment]);

    setPaymentForm({
      amount: "",
      paymentDate: today,
      method: "M-Pesa",
      reference: "",
    });

    setPaymentMember(null);
    setShowPaymentModal(false);
  };

  // =====================================================
  // SUMMARY CARDS
  // =====================================================

  const summaryCards = [
    {
      title: "Registered Members",
      value: activeMembers.length.toString(),
      description: "Active contribution members",
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      title: "Expected Kitty",
      value: formatKES(expectedTotal),
      description: formatMonth(selectedMonth),
      icon: Wallet,
      color: "text-blue-600",
      bg: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      title: "Collected",
      value: formatKES(collectedTotal),
      description: "Payments received this month",
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-100 dark:bg-green-900/30",
    },
    {
      title: "Outstanding",
      value: formatKES(outstandingTotal),
      description: "Remaining amount to collect",
      icon: AlertCircle,
      color: "text-orange-600",
      bg: "bg-orange-100 dark:bg-orange-900/30",
    },
  ];

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 dark:bg-gray-950 sm:p-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Contribution & Welfare
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage contribution members and monthly kitty collections.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-medium text-purple-700 dark:border-purple-900 dark:bg-purple-900/20 dark:text-purple-300">
          <Church size={18} />
          Treasurer / Welfare Officer
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {card.title}
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-lg p-3 ${card.bg}`}>
                  <Icon className={card.color} size={22} />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* TABS */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap border-b border-gray-200 dark:border-gray-800">
          <button
            type="button"
            onClick={() => setActiveTab("registration")}
            className={`border-b-2 px-5 py-4 text-sm font-semibold transition ${
              activeTab === "registration"
                ? "border-purple-600 text-purple-700 dark:text-purple-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Registration
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("kitty")}
            className={`border-b-2 px-5 py-4 text-sm font-semibold transition ${
              activeTab === "kitty"
                ? "border-purple-600 text-purple-700 dark:text-purple-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Monthly Kitty
          </button>
        </div>

        {/* REGISTRATION TAB */}
        {activeTab === "registration" && (
          <div className="p-4 sm:p-6">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Contribution Members
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Register members and set their individual monthly kitty
                  amount.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRegistrationModal(true)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
              >
                <UserPlus size={18} />
                Register Member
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
                  type="text"
                  value={searchMember}
                  onChange={(e) => setSearchMember(e.target.value)}
                  placeholder="Search name, member ID, phone or branch..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>
            </div>

            {/* MEMBERS TABLE */}
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
              <table className="w-full min-w-237.5 text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Member ID</th>
                    <th className="px-4 py-3 font-semibold">Full Name</th>
                    <th className="px-4 py-3 font-semibold">Phone Number</th>
                    <th className="px-4 py-3 font-semibold">Branch</th>
                    <th className="px-4 py-3 font-semibold">Monthly Amount</th>
                    <th className="px-4 py-3 font-semibold">
                      Registration Date
                    </th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {filteredMembers.map((member) => (
                    <tr
                      key={member.id}
                      className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-purple-700 dark:text-purple-400">
                        {member.memberId}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-900 dark:text-white">
                        {member.fullName}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-gray-600 dark:text-gray-300">
                        {member.phoneNumber}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-gray-600 dark:text-gray-300">
                        {member.branch}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-900 dark:text-white">
                        {formatKES(member.expectedAmount)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-gray-600 dark:text-gray-300">
                        {member.registrationDate}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          {member.status}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedMember(member)}
                          title="View member details"
                          className="inline-flex rounded-lg p-2 text-gray-500 transition hover:bg-purple-100 hover:text-purple-700 dark:hover:bg-purple-900/30 dark:hover:text-purple-400"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-14 text-center">
                        <div className="mx-auto flex max-w-sm flex-col items-center">
                          <div className="mb-3 rounded-full bg-purple-100 p-4 dark:bg-purple-900/30">
                            <Users
                              size={28}
                              className="text-purple-700 dark:text-purple-400"
                            />
                          </div>

                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {searchMember
                              ? "No matching members"
                              : "No members registered yet"}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {searchMember
                              ? "Try searching with a different name, phone number or branch."
                              : "Register your first contribution member to get started."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-2 text-xs text-gray-500 dark:text-gray-400 sm:flex-row sm:items-center">
              <p>
                Showing {filteredMembers.length} of {members.length} registered
                members
              </p>

              <p>Active contribution members: {activeMembers.length}</p>
            </div>
          </div>
        )}

        {/* MONTHLY KITTY TAB */}
        {activeTab === "kitty" && (
          <div className="p-4 sm:p-6">
            {/* MONTH HEADER */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Monthly Kitty
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Track each member's expected amount and payments.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowRegistrationModal(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
                >
                  <UserPlus size={17} />
                  Register Member
                </button>
              </div>
            </div>

            {/* MONTHLY SUMMARY */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Expected
                </p>
                <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                  {formatKES(expectedTotal)}
                </p>
              </div>

              <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900/50 dark:bg-green-900/10">
                <p className="text-sm text-green-700 dark:text-green-400">
                  Collected
                </p>
                <p className="mt-2 text-xl font-bold text-green-700 dark:text-green-400">
                  {formatKES(collectedTotal)}
                </p>
              </div>

              <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 dark:border-orange-900/50 dark:bg-orange-900/10">
                <p className="text-sm text-orange-700 dark:text-orange-400">
                  Outstanding
                </p>
                <p className="mt-2 text-xl font-bold text-orange-700 dark:text-orange-400">
                  {formatKES(outstandingTotal)}
                </p>
              </div>
            </div>

            {overpaidTotal > 0 && (
              <div className="mb-6 flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-900/10">
                <AlertCircle
                  size={20}
                  className="mt-0.5 text-blue-600 dark:text-blue-400"
                />

                <div>
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                    Overpayments recorded
                  </p>
                  <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                    Total overpaid amount: {formatKES(overpaidTotal)}
                  </p>
                </div>
              </div>
            )}

            {/* SEARCH */}
            <div className="mb-5">
              <div className="relative max-w-md">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={kittySearch}
                  onChange={(e) => setKittySearch(e.target.value)}
                  placeholder="Search member name, ID or branch..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>
            </div>

            {/* KITTY TABLE */}
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
              <table className="w-full min-w-225 text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Member</th>
                    <th className="px-4 py-3 font-semibold">Branch</th>
                    <th className="px-4 py-3 font-semibold">Expected</th>
                    <th className="px-4 py-3 font-semibold">Paid</th>
                    <th className="px-4 py-3 font-semibold">Balance</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {filteredKittyMembers.map((member) => {
                    const paid = getMemberPaidAmount(member.id);
                    const balance = member.expectedAmount - paid;

                    const status =
                      paid >= member.expectedAmount
                        ? "Paid"
                        : paid > 0
                          ? "Partially Paid"
                          : "Unpaid";

                    return (
                      <tr
                        key={member.id}
                        className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      >
                        <td className="px-4 py-4">
                          <p className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                            {member.fullName}
                          </p>
                          <p className="mt-1 text-xs text-purple-700 dark:text-purple-400">
                            {member.memberId}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-gray-600 dark:text-gray-300">
                          {member.branch}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-900 dark:text-white">
                          {formatKES(member.expectedAmount)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-medium text-green-700 dark:text-green-400">
                          {formatKES(paid)}
                        </td>

                        <td
                          className={`whitespace-nowrap px-4 py-4 font-medium ${
                            balance > 0
                              ? "text-orange-700 dark:text-orange-400"
                              : balance < 0
                                ? "text-blue-700 dark:text-blue-400"
                                : "text-gray-600 dark:text-gray-300"
                          }`}
                        >
                          {balance < 0
                            ? `Overpaid ${formatKES(Math.abs(balance))}`
                            : formatKES(balance)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              status === "Paid"
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                : status === "Partially Paid"
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                  : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => openPaymentModal(member)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-purple-800"
                          >
                            <Plus size={15} />
                            Record Payment
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredKittyMembers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-14 text-center">
                        <div className="mx-auto flex max-w-sm flex-col items-center">
                          <div className="mb-3 rounded-full bg-purple-100 p-4 dark:bg-purple-900/30">
                            <Wallet
                              size={28}
                              className="text-purple-700 dark:text-purple-400"
                            />
                          </div>

                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {kittySearch
                              ? "No matching members"
                              : "No contribution members"}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {kittySearch
                              ? "Try another search term."
                              : "Register members first to start tracking monthly kitty."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAYMENT RECORDS */}
            <div className="mt-8">
              <div className="mb-4 flex items-center gap-2">
                <Receipt
                  size={20}
                  className="text-purple-700 dark:text-purple-400"
                />

                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                  Payment Records
                </h3>
              </div>

              {monthlyPayments.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No payments recorded for {formatMonth(selectedMonth)} yet.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
                  <table className="w-full min-w-175 text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Member</th>
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Method</th>
                        <th className="px-4 py-3 font-semibold">Reference</th>
                        <th className="px-4 py-3 font-semibold">Amount</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {monthlyPayments.map((payment) => {
                        const member = members.find(
                          (item) => item.id === payment.memberId,
                        );

                        return (
                          <tr key={payment.id}>
                            <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900 dark:text-white">
                              {member?.fullName ?? "Unknown member"}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                              {new Date(
                                `${payment.paymentDate}T00:00:00`,
                              ).toLocaleDateString("en-GB")}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                              {payment.method}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                              {payment.reference || "—"}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 font-semibold text-green-700 dark:text-green-400">
                              {formatKES(payment.amount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* REGISTER MEMBER MODAL */}
      {showRegistrationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Register Contribution Member
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Enter the member's details and monthly kitty amount.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRegistrationModal(false)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRegisterMember} className="space-y-5 p-6">
              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="fullName"
                  type="text"
                  required
                  value={memberForm.fullName}
                  onChange={(e) =>
                    setMemberForm({
                      ...memberForm,
                      fullName: e.target.value,
                    })
                  }
                  placeholder="Enter member's full name"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>

              {/* PHONE */}
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>

                <input
                  id="phoneNumber"
                  type="tel"
                  required
                  value={memberForm.phoneNumber}
                  onChange={(e) =>
                    setMemberForm({
                      ...memberForm,
                      phoneNumber: e.target.value,
                    })
                  }
                  placeholder="e.g. 07XX XXX XXX"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>

              {/* BRANCH */}
              <div>
                <label
                  htmlFor="branch"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Branch <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <select
                    id="branch"
                    required
                    value={memberForm.branch}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        branch: e.target.value as ChurchBranch | "",
                      })
                    }
                    className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-10 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  >
                    <option value="" disabled>
                      Select church branch
                    </option>

                    {BRANCHES.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              {/* INDIVIDUAL MONTHLY AMOUNT */}
              <div>
                <label
                  htmlFor="expectedAmount"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Expected Monthly Kitty (KES){" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="expectedAmount"
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={memberForm.expectedAmount}
                  onChange={(e) =>
                    setMemberForm({
                      ...memberForm,
                      expectedAmount: e.target.value,
                    })
                  }
                  placeholder="Enter this member's monthly amount"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />

                <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                  This amount will be used as the member's expected contribution
                  each month.
                </p>
              </div>

              {/* REGISTRATION DATE */}
              <div>
                <label
                  htmlFor="registrationDate"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Registration Date <span className="text-red-500">*</span>
                </label>

                <input
                  id="registrationDate"
                  type="date"
                  required
                  value={memberForm.registrationDate}
                  onChange={(e) =>
                    setMemberForm({
                      ...memberForm,
                      registrationDate: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 dark:border-gray-800 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowRegistrationModal(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
                >
                  <UserPlus size={17} />
                  Register Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {showPaymentModal && paymentMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Record Kitty Payment
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {paymentMember.fullName} · {formatMonth(selectedMonth)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowPaymentModal(false);
                  setPaymentMember(null);
                }}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-5 p-6">
              {/* PAYMENT SUMMARY */}
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Expected
                  </p>
                  <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                    {formatKES(paymentMember.expectedAmount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Already Paid
                  </p>
                  <p className="mt-1 font-semibold text-green-700 dark:text-green-400">
                    {formatKES(getMemberPaidAmount(paymentMember.id))}
                  </p>
                </div>
              </div>

              {/* AMOUNT */}
              <div>
                <label
                  htmlFor="paymentAmount"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Payment Amount (KES) <span className="text-red-500">*</span>
                </label>

                <input
                  id="paymentAmount"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={paymentForm.amount}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      amount: e.target.value,
                    })
                  }
                  placeholder="Enter amount received"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>

              {/* PAYMENT DATE */}
              <div>
                <label
                  htmlFor="paymentDate"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Payment Date <span className="text-red-500">*</span>
                </label>

                <input
                  id="paymentDate"
                  type="date"
                  required
                  value={paymentForm.paymentDate}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      paymentDate: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>

              {/* PAYMENT METHOD */}
              <div>
                <label
                  htmlFor="paymentMethod"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Payment Method <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <select
                    id="paymentMethod"
                    required
                    value={paymentForm.method}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        method: e.target.value as PaymentMethod,
                      })
                    }
                    className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-10 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              {/* REFERENCE */}
              <div>
                <label
                  htmlFor="paymentReference"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Transaction / Receipt Reference
                </label>

                <input
                  id="paymentReference"
                  type="text"
                  value={paymentForm.reference}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      reference: e.target.value,
                    })
                  }
                  placeholder="e.g. M-Pesa transaction code"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 dark:border-gray-800 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowPaymentModal(false);
                    setPaymentMember(null);
                  }}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
                >
                  <CheckCircle2 size={17} />
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MEMBER DETAILS MODAL */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-md rounded-xl bg-white shadow-xl dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Member Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                  {selectedMember.fullName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {selectedMember.fullName}
                  </h3>

                  <p className="text-sm text-purple-700 dark:text-purple-400">
                    {selectedMember.memberId}
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Phone Number
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                    {selectedMember.phoneNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Branch
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                    {selectedMember.branch}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Expected Monthly Kitty
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                    {formatKES(selectedMember.expectedAmount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Registration Date
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                    {selectedMember.registrationDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Status
                  </p>
                  <span className="mt-1 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    {selectedMember.status}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="w-full rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
