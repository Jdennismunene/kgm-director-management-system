import {
  Award,
  Download,
  Eye,
  Search,
  ShieldCheck,
  FileCheck,
} from "lucide-react";
import { useState } from "react";

import IssueCertificateModal, {
  type NewCertificate,
} from "../../components/Training/IssueCertificateModal";
import CertificatePreview from "../../components/Training/CertificatePreview";
import CertificateVerification from "../../components/Training/CertificateVerification";

// =====================================================
// CERTIFICATE TYPE
// =====================================================

interface Certificate {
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
// CERTIFICATES PAGE
// =====================================================

function Certificates() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("All Levels");
  const [selectedStatus, setSelectedStatus] = useState("All Status");

  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const [selectedCertificate, setSelectedCertificate] =
    useState<Certificate | null>(null);

  // ===================================================
  // SAMPLE CERTIFICATE DATA
  // ===================================================

  const [certificates, setCertificates] = useState<Certificate[]>([
    {
      id: "1",
      certificateNumber: "KGM-CERT-001",
      traineeName: "Samuel Kariuki",
      traineeId: "KGM-TR-004",
      level: "Level 2",
      cohort: "2026 Cohort B",
      issueDate: "09 May 2026",
      status: "Issued",
    },
    {
      id: "2",
      certificateNumber: "KGM-CERT-002",
      traineeName: "Mary Wanjiku",
      traineeId: "KGM-TR-001",
      level: "Level 1",
      cohort: "2026 Cohort A",
      issueDate: "04 Apr 2026",
      status: "Issued",
    },
    {
      id: "3",
      certificateNumber: "KGM-CERT-003",
      traineeName: "Peter Kamau",
      traineeId: "KGM-TR-002",
      level: "Level 1",
      cohort: "2026 Cohort A",
      issueDate: "04 Apr 2026",
      status: "Issued",
    },
    {
      id: "4",
      certificateNumber: "KGM-CERT-004",
      traineeName: "Jane Njeri",
      traineeId: "KGM-TR-003",
      level: "Level 1",
      cohort: "2026 Cohort A",
      issueDate: "04 Apr 2026",
      status: "Pending",
    },
  ]);

  // ===================================================
  // FILTER CERTIFICATES
  // ===================================================

  const filteredCertificates = certificates.filter((certificate) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      certificate.traineeName.toLowerCase().includes(search) ||
      certificate.certificateNumber.toLowerCase().includes(search) ||
      certificate.traineeId.toLowerCase().includes(search);

    const matchesLevel =
      selectedLevel === "All Levels" || certificate.level === selectedLevel;

    const matchesStatus =
      selectedStatus === "All Status" || certificate.status === selectedStatus;

    return matchesSearch && matchesLevel && matchesStatus;
  });

  // ===================================================
  // ISSUE CERTIFICATE
  // ===================================================

  const handleIssueCertificate = (certificate: NewCertificate) => {
    setCertificates((currentCertificates) => [
      ...currentCertificates,
      certificate,
    ]);
  };

  // ===================================================
  // SUMMARY
  // ===================================================

  const totalCertificates = certificates.length;

  const issuedCertificates = certificates.filter(
    (certificate) => certificate.status === "Issued",
  ).length;

  const pendingCertificates = certificates.filter(
    (certificate) => certificate.status === "Pending",
  ).length;

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div className="mx-4 mt-3 space-y-6 pb-4">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Certificates
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage, issue and verify training certificates for Sunday School
            teachers.
          </p>
        </div>

        {/* HEADER ACTIONS */}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setShowVerificationModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#5F4A8B] px-4 py-2.5 text-sm font-medium text-[#5F4A8B] transition hover:bg-purple-50 dark:hover:bg-gray-800"
          >
            <ShieldCheck size={18} />
            Verify Certificate
          </button>

          <button
            type="button"
            onClick={() => setShowIssueModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4f3d75]"
          >
            <Award size={18} />
            Issue Certificate
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Certificates
            </p>
            <Award className="text-[#5F4A8B]" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {totalCertificates}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Certificates Issued
            </p>
            <FileCheck className="text-green-600" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {issuedCertificates}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Pending Certificates
            </p>
            <ShieldCheck className="text-orange-500" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {pendingCertificates}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Training Levels
            </p>
            <Award className="text-blue-600" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            2
          </h2>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Level 1 and Level 2
          </p>
        </div>
      </div>

      {/* CERTIFICATE RECORDS */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="border-b border-gray-200 p-5 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Certificate Records
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View and manage certificates issued to registered trainees.
          </p>
        </div>

        {/* FILTERS */}

        <div className="flex flex-col gap-3 p-5 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search trainee or certificate number..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <select
            value={selectedLevel}
            onChange={(event) => setSelectedLevel(event.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            <option>All Levels</option>
            <option>Level 1</option>
            <option>Level 2</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            <option>All Status</option>
            <option>Issued</option>
            <option>Pending</option>
          </select>
        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-225 text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-5 py-4 font-medium">Certificate Number</th>
                <th className="px-5 py-4 font-medium">Trainee</th>
                <th className="px-5 py-4 font-medium">Training Level</th>
                <th className="px-5 py-4 font-medium">Cohort</th>
                <th className="px-5 py-4 font-medium">Issue Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredCertificates.map((certificate) => (
                <tr
                  key={certificate.id}
                  className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <td className="px-5 py-4 font-medium text-[#5F4A8B]">
                    {certificate.certificateNumber}
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {certificate.traineeName}
                    </div>

                    <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {certificate.traineeId}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                    {certificate.level}
                  </td>

                  <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                    {certificate.cohort}
                  </td>

                  <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                    {certificate.issueDate}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        certificate.status === "Issued"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                      }`}
                    >
                      {certificate.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        title="View Certificate"
                        onClick={() => setSelectedCertificate(certificate)}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-purple-50 hover:text-[#5F4A8B] dark:hover:bg-gray-800"
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        type="button"
                        title="Preview or download certificate"
                        onClick={() => setSelectedCertificate(certificate)}
                        disabled={certificate.status !== "Issued"}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-purple-50 hover:text-[#5F4A8B] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-gray-800"
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCertificates.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    No certificates found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}

        <div className="border-t border-gray-200 px-5 py-4 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {filteredCertificates.length} of {totalCertificates}{" "}
            certificates
          </p>
        </div>
      </div>

      {/* ISSUE CERTIFICATE MODAL */}

      <IssueCertificateModal
        isOpen={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        onIssue={handleIssueCertificate}
      />

      {/* CERTIFICATE PREVIEW */}

      <CertificatePreview
        certificate={selectedCertificate}
        isOpen={selectedCertificate !== null}
        onClose={() => setSelectedCertificate(null)}
      />

      {/* CERTIFICATE VERIFICATION */}

      <CertificateVerification
        certificates={certificates}
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
      />
    </div>
  );
}

export default Certificates;
