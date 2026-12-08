import { FileText, Save, Upload, X } from "lucide-react";
import { useState } from "react";

import {
  uploadTeacherDocument,
  type TeacherDocument,
  type TeacherDocumentCategory,
} from "../../services/teacherService";

interface UploadTeacherDocumentModalProps {
  teacherId: string;
  onClose: () => void;
  onSave: (document: TeacherDocument) => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const UploadTeacherDocumentModal = ({
  teacherId,
  onClose,
  onSave,
}: UploadTeacherDocumentModalProps) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<TeacherDocumentCategory>("OTHER");

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} Bytes`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // =====================================================
  // HANDLE FILE SELECTION
  // =====================================================

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.currentTarget.files?.[0] ?? null;

    setError(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
    const extension = selectedFile.name
      .substring(selectedFile.name.lastIndexOf("."))
      .toLowerCase();

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

    if (
      !allowedExtensions.includes(extension) ||
      (selectedFile.type && !allowedTypes.includes(selectedFile.type))
    ) {
      setFile(null);
      event.currentTarget.value = "";
      setError("Only PDF, JPG and PNG files are supported.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      event.currentTarget.value = "";
      setError("File size cannot exceed 10 MB.");
      return;
    }

    setFile(selectedFile);

    if (!name.trim()) {
      setName(selectedFile.name.replace(/\.[^/.]+$/, ""));
    }
  };

  // =====================================================
  // REMOVE SELECTED FILE
  // =====================================================

  const handleRemoveFile = () => {
    setFile(null);

    const input = document.getElementById(
      "teacher-document-file",
    ) as HTMLInputElement | null;

    if (input) {
      input.value = "";
    }

    setError(null);
  };

  // =====================================================
  // UPLOAD DOCUMENT
  // =====================================================

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError(null);

    if (!name.trim()) {
      setError("Please enter a document name.");
      return;
    }

    if (!file) {
      setError("Please select a document to upload.");
      return;
    }

    try {
      setLoading(true);

      const uploadedDocument = await uploadTeacherDocument(teacherId, {
        name: name.trim(),
        category,
        file,
      });

      onSave(uploadedDocument);
      onClose();
    } catch (error: any) {
      console.error("Teacher document upload error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to upload document. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-800">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Upload Document
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Add a document to this teacher's records.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50 dark:hover:bg-gray-700 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-6">
            {/* DOCUMENT NAME */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Document Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={150}
                placeholder="e.g. Employment Contract"
                disabled={loading}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#365452] focus:ring-2 focus:ring-[#365452]/10 disabled:opacity-60 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* DOCUMENT CATEGORY */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Document Category
              </label>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as TeacherDocumentCategory)
                }
                disabled={loading}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#365452] focus:ring-2 focus:ring-[#365452]/10 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="OTHER">Other</option>
                <option value="IDENTIFICATION">Identification</option>
                <option value="EDUCATION">Education Certificates</option>
                <option value="MEDICAL">Medical Documents</option>
                <option value="CONSENT">Consent</option>
                <option value="PHOTO">Photo</option>
              </select>
            </div>

            {/* FILE SELECTION */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Select Document
              </label>

              <div className="rounded-lg border-2 border-dashed border-gray-300 p-4 transition hover:border-[#365452] dark:border-gray-600">
                <div className="mb-3 flex items-center gap-2">
                  <Upload
                    size={20}
                    className="text-[#365452] dark:text-[#8eb0ac]"
                  />

                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Choose a document from your device
                  </span>
                </div>

                <input
                  id="teacher-document-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="block w-full cursor-pointer text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#365452] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[#2c4543] disabled:opacity-50 dark:text-gray-300"
                />

                <p className="mt-2 text-xs text-gray-400">
                  PDF, JPG or PNG (Maximum 10 MB)
                </p>
              </div>

              {/* SELECTED FILE */}
              {file && (
                <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#365452]/5 p-3 dark:bg-[#8eb0ac]/10">
                  <FileText
                    size={22}
                    className="shrink-0 text-[#365452] dark:text-[#8eb0ac]"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800 dark:text-white">
                      {file.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {formatFileSize(file.size)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleRemoveFile}
                    className="rounded-lg p-1 text-gray-400 hover:bg-gray-200 hover:text-red-500 dark:hover:bg-gray-700"
                    title="Remove selected file"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !file}
              className="flex items-center gap-2 rounded-lg bg-[#365452] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2c4543] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />

              {loading ? "Uploading..." : "Upload Document"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadTeacherDocumentModal;
