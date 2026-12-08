import {
  Download,
  FileText,
  FolderOpen,
  MoreVertical,
  Plus,
  Trash2,
  RefreshCw,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";

import {
  getTeacherDocuments,
  deleteTeacherDocument,
  downloadTeacherDocument,
  type TeacherDocument as TeacherDocumentType,
} from "../../services/teacherService";

import type { Teacher } from "../../services/teacherService";

import UploadTeacherDocumentModal from "./UploadTeacherDocumentModal";

// =====================================================
// PROPS
// =====================================================

interface TeacherDocumentsProps {
  teacher: Teacher;
}

// =====================================================
// COMPONENT
// =====================================================

const TeacherDocuments = ({ teacher }: TeacherDocumentsProps) => {
  const [documents, setDocuments] = useState<TeacherDocumentType[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showUploadModal, setShowUploadModal] = useState(false);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // =====================================================
  // FORMAT FILE SIZE
  // =====================================================

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} Bytes`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // =====================================================
  // LOAD TEACHER DOCUMENTS
  // =====================================================

  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getTeacherDocuments(teacher.id);

      setDocuments(data);
    } catch (error: any) {
      console.error("Error loading teacher documents:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load teacher documents. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [teacher.id]);

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  // =====================================================
  // HANDLE SUCCESSFUL UPLOAD
  // =====================================================

  const handleAddDocument = (document: TeacherDocumentType) => {
    setDocuments((current) => [
      document,
      ...current.filter((item) => item.id !== document.id),
    ]);

    setShowUploadModal(false);
    setError(null);
  };

  // =====================================================
  // DELETE DOCUMENT
  // =====================================================

  const handleDeleteDocument = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this document? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError(null);

      // Delete from the backend database and stored file.
      await deleteTeacherDocument(id);

      // Update the UI only after backend deletion succeeds.
      setDocuments((current) =>
        current.filter((document) => document.id !== id),
      );

      setOpenMenuId(null);
    } catch (error: any) {
      console.error("Error deleting teacher document:", error);

      setError(
        error.response?.data?.message ||
          "Failed to delete document. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // DOWNLOAD DOCUMENT
  // =====================================================

  const handleDownload = async (document: TeacherDocumentType) => {
    try {
      setDownloadingId(document.id);
      setError(null);

      // Request the actual file from the backend.
      const blob = await downloadTeacherDocument(document.id);

      // Create a temporary browser URL for the downloaded file.
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = window.document.createElement("a");

      link.href = downloadUrl;
      link.download = document.originalName || document.fileName || "document";

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      // Release the temporary URL after the browser starts downloading.
      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);
    } catch (error: any) {
      console.error("Error downloading teacher document:", error);

      let message = "Failed to download document. Please try again.";

      if (error.response?.data instanceof Blob) {
        try {
          const responseText = await error.response.data.text();
          const responseData = JSON.parse(responseText);

          message = responseData.message || message;
        } catch {
          // Keep the default error message.
        }
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      }

      setError(message);
    } finally {
      setDownloadingId(null);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="space-y-6">
      {/* HEADER AND DOCUMENT LIST */}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Teacher Documents
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage documents and files associated with {teacher.name}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDocuments()}
              disabled={loading}
              title="Refresh documents"
              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            </button>

            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#365452] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2c4543]"
            >
              <Plus size={17} />
              Upload Document
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="m-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        {/* DOCUMENT LIST */}

        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {loading ? (
            <div className="px-6 py-12 text-center">
              <RefreshCw
                size={25}
                className="mx-auto animate-spin text-[#365452] dark:text-[#8eb0ac]"
              />

              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                Loading teacher documents...
              </p>
            </div>
          ) : documents.length > 0 ? (
            documents.map((document) => (
              <div
                key={document.id}
                className="flex flex-col gap-4 px-6 py-4 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-gray-700/30"
              >
                {/* FILE INFORMATION */}

                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#365452]/10 dark:bg-[#8eb0ac]/10">
                    <FileText
                      size={19}
                      className="text-[#365452] dark:text-[#8eb0ac]"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                      {document.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {document.type} • {formatFileSize(document.size)} •
                      Uploaded {formatDate(document.createdAt)}
                    </p>

                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                      {document.category.replace(/_/g, " ")}
                    </p>
                  </div>
                </div>

                {/* ACTIONS */}

                <div className="relative flex shrink-0 items-center gap-1">
                  {/* DOWNLOAD */}

                  <button
                    type="button"
                    title="Download document"
                    disabled={
                      downloadingId === document.id ||
                      deletingId === document.id
                    }
                    onClick={() => void handleDownload(document)}
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-[#365452] disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-[#8eb0ac]"
                  >
                    {downloadingId === document.id ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <Download size={17} />
                    )}
                  </button>

                  {/* MORE OPTIONS */}

                  <button
                    type="button"
                    title="More options"
                    disabled={deletingId === document.id}
                    onClick={() =>
                      setOpenMenuId(
                        openMenuId === document.id ? null : document.id,
                      )
                    }
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-700"
                  >
                    <MoreVertical size={17} />
                  </button>

                  {openMenuId === document.id && (
                    <div className="absolute right-0 top-10 z-10 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-600 dark:bg-gray-800">
                      <button
                        type="button"
                        disabled={
                          deletingId === document.id ||
                          downloadingId === document.id
                        }
                        onClick={() => void handleDeleteDocument(document.id)}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        {deletingId === document.id ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}

                        {deletingId === document.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center">
              <FolderOpen
                size={32}
                className="mx-auto text-gray-400 dark:text-gray-500"
              />

              <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                No documents
              </p>

              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                No documents have been uploaded for this teacher yet.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* DOCUMENT INFORMATION */}

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          Document Information
        </h2>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Keep important teacher records such as certificates, contracts,
          identification documents, and other supporting files here.
        </p>
      </div>

      {/* UPLOAD MODAL */}

      {showUploadModal && (
        <UploadTeacherDocumentModal
          teacherId={teacher.id}
          onClose={() => setShowUploadModal(false)}
          onSave={handleAddDocument}
        />
      )}
    </div>
  );
};

export default TeacherDocuments;
