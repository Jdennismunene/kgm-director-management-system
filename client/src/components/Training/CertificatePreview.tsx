import { Award, Printer, X } from "lucide-react";
import type { NewCertificate } from "./IssueCertificateModal";

// =====================================================
// COMPONENT PROPS
// =====================================================

interface CertificatePreviewProps {
  certificate: NewCertificate | null;
  isOpen: boolean;
  onClose: () => void;
}

// =====================================================
// CERTIFICATE PREVIEW
// =====================================================

function CertificatePreview({
  certificate,
  isOpen,
  onClose,
}: CertificatePreviewProps) {
  // ===================================================
  // PRINT CERTIFICATE
  // ===================================================

  const handlePrint = () => {
    window.print();
  };

  // ===================================================
  // RENDER
  // ===================================================

  if (!isOpen || !certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <style>
        {`
    @media print {
      body * {
        visibility: hidden !important;
      }

      #kgm-certificate,
      #kgm-certificate * {
        visibility: visible !important;
      }

      #kgm-certificate {
        position: fixed !important;
        left: 0 !important;
        top: 0 !important;
        width: 100% !important;
        max-width: none !important;
        aspect-ratio: auto !important;
        margin: 0 !important;
        box-sizing: border-box !important;
      }
    }
  `}
      </style>
      <div className="w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* MODAL HEADER */}

        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700 print:hidden">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Certificate Preview
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Preview the training certificate before printing.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* CERTIFICATE */}

        <div className="max-h-[75vh] overflow-y-auto p-4 sm:p-8 print:max-h-none print:overflow-visible print:p-0">
          <div
            id="kgm-certificate"
            className="relative mx-auto aspect-[1.414/1] w-full max-w-3xl border-10 border-double border-[#5F4A8B] bg-white p-5 text-center text-gray-900 sm:p-10"
          >
            {/* INNER BORDER */}

            <div className="flex h-full flex-col items-center justify-center border border-[#5F4A8B]/30 px-3 py-5 sm:px-8 sm:py-8">
              {/* ORGANIZATION */}

              <div className="mb-3 flex items-center justify-center gap-2 text-[#5F4A8B]">
                <Award size={32} />

                <div className="text-left">
                  <h1 className="text-sm font-bold uppercase tracking-wider sm:text-lg">
                    KGM Sunday School
                  </h1>

                  <p className="text-[10px] tracking-wide sm:text-xs">
                    Training & Resources
                  </p>
                </div>
              </div>

              {/* CERTIFICATE TITLE */}

              <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-gray-500 sm:text-sm">
                Certificate of Completion
              </p>

              <h2 className="mt-2 text-xl font-bold uppercase tracking-wide text-[#5F4A8B] sm:text-3xl">
                Certificate
              </h2>

              <p className="mt-4 text-xs italic text-gray-600 sm:text-base">
                This certificate is proudly presented to
              </p>

              {/* TRAINEE NAME */}

              <h3 className="mt-3 w-full border-b border-[#5F4A8B]/40 pb-2 text-lg font-bold text-gray-900 sm:text-3xl">
                {certificate.traineeName}
              </h3>

              {/* COMPLETION STATEMENT */}

              <p className="mt-4 max-w-xl text-xs leading-relaxed text-gray-600 sm:text-base">
                In recognition of successfully completing the
                <span className="font-semibold text-[#5F4A8B]">
                  {" "}
                  {certificate.level}
                </span>{" "}
                Sunday School Teacher Training Programme.
              </p>

              {/* DETAILS */}

              <div className="mt-4 space-y-1 text-[10px] text-gray-600 sm:text-sm">
                <p>
                  <span className="font-semibold">Cohort:</span>{" "}
                  {certificate.cohort}
                </p>

                <p>
                  <span className="font-semibold">Certificate No:</span>{" "}
                  {certificate.certificateNumber}
                </p>

                <p>
                  <span className="font-semibold">Issue Date:</span>{" "}
                  {certificate.issueDate}
                </p>
              </div>

              {/* SIGNATURES */}

              <div className="mt-6 grid w-full grid-cols-2 gap-8 sm:mt-10 sm:gap-16">
                <div>
                  <div className="border-t border-gray-400 pt-2">
                    <p className="text-[10px] font-semibold sm:text-sm">
                      Training Coordinator
                    </p>
                  </div>
                </div>

                <div>
                  <div className="border-t border-gray-400 pt-2">
                    <p className="text-[10px] font-semibold sm:text-sm">
                      Director
                    </p>
                  </div>
                </div>
              </div>

              {/* FOOTER */}

              <p className="mt-4 text-[9px] text-gray-400 sm:text-xs">
                KGM Sunday School Management System
              </p>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Close
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-[#5F4A8B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4f3d75]"
          >
            <Printer size={18} />
            Print Certificate
          </button>
        </div>
      </div>
    </div>
  );
}

export default CertificatePreview;
