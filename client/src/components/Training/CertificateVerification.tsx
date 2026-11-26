import { Search, ShieldCheck, X, CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";

// =====================================================
// CERTIFICATE TYPE
// =====================================================

interface CertificateRecord {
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

interface CertificateVerificationProps {
  certificates: CertificateRecord[];
  isOpen: boolean;
  onClose: () => void;
}

// =====================================================
// CERTIFICATE VERIFICATION
// =====================================================

function CertificateVerification({
  certificates,
  isOpen,
  onClose,
}: CertificateVerificationProps) {
  const [certificateNumber, setCertificateNumber] = useState("");
  const [searched, setSearched] = useState(false);
  const [verifiedCertificate, setVerifiedCertificate] =
    useState<CertificateRecord | null>(null);

  // ===================================================
  // VERIFY CERTIFICATE
  // ===================================================

  const handleVerify = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedNumber = certificateNumber.trim().toLowerCase();

    const result = certificates.find(
      (certificate) =>
        certificate.certificateNumber.toLowerCase() === normalizedNumber &&
        certificate.status === "Issued",
    );

    setVerifiedCertificate(result ?? null);
    setSearched(true);
  };

  // ===================================================
  // CLOSE MODAL
  // ===================================================

  const handleClose = () => {
    setCertificateNumber("");
    setVerifiedCertificate(null);
    setSearched(false);
    onClose();
  };

  // ===================================================
  // RENDER
  // ===================================================

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-[#5F4A8B] dark:bg-purple-900/30">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Verify Certificate
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Check certificate authenticity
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

        {/* FORM */}

        <form onSubmit={handleVerify} className="p-6">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Certificate Number
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={certificateNumber}
                onChange={(event) => {
                  setCertificateNumber(event.target.value);
                  setSearched(false);
                  setVerifiedCertificate(null);
                }}
                placeholder="e.g. KGM-CERT-001"
                required
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-[#5F4A8B] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4f3d75]"
            >
              <Search size={17} />
              Verify
            </button>
          </div>
        </form>

        {/* VERIFICATION RESULT */}

        {searched && (
          <div className="px-6 pb-6">
            {verifiedCertificate ? (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-900/20">
                <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <CheckCircle2 size={22} />

                  <h3 className="font-semibold">Certificate Verified</h3>
                </div>

                <p className="mt-2 text-sm text-green-700 dark:text-green-400">
                  This certificate matches an issued KGM training record.
                </p>

                <div className="mt-4 space-y-2 border-t border-green-200 pt-3 text-sm dark:border-green-900">
                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Trainee:</span>{" "}
                    {verifiedCertificate.traineeName}
                  </p>

                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Registration:</span>{" "}
                    {verifiedCertificate.traineeId}
                  </p>

                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Level:</span>{" "}
                    {verifiedCertificate.level}
                  </p>

                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Cohort:</span>{" "}
                    {verifiedCertificate.cohort}
                  </p>

                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Issue Date:</span>{" "}
                    {verifiedCertificate.issueDate}
                  </p>

                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Certificate No:</span>{" "}
                    {verifiedCertificate.certificateNumber}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20">
                <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                  <XCircle size={22} />

                  <h3 className="font-semibold">Certificate Not Verified</h3>
                </div>

                <p className="mt-2 text-sm text-red-700 dark:text-red-400">
                  No issued certificate was found with this number. Please check
                  the certificate number and try again.
                </p>
              </div>
            )}
          </div>
        )}

        {/* FOOTER */}

        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-700">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default CertificateVerification;
