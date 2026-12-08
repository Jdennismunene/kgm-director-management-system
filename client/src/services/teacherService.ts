import api from "./api";

// =====================================================
// TYPES
// =====================================================

export interface TeacherGrade {
  id: string;
  name: string;
  description?: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt?: string;
  updatedAt?: string;
}

export interface TeacherLesson {
  id: string;
  title: string;
  category: string;
  date: string;
  progress: number;
  status: "COMPLETED" | "IN_PROGRESS";
  score?: number | null;
  teacher: string;
  teacherId?: string | null;
  childId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherNote {
  id: string;
  title: string;
  content: string;
  author: string;
  role: string;
  teacherId?: string | null;
  date: string;
  type: "GENERAL" | "PRAYER" | "PROGRESS" | "FOLLOW_UP";
  pinned: boolean;
  childId: string;
  createdAt: string;
  updatedAt: string;
}

// =====================================================
// TEACHER DOCUMENT TYPES
// =====================================================

export type TeacherDocumentType = "PDF" | "JPG" | "PNG";

export type TeacherDocumentCategory =
  | "IDENTIFICATION"
  | "CONSENT"
  | "PHOTO"
  | "MEDICAL"
  | "EDUCATION"
  | "OTHER";

export interface TeacherDocument {
  id: string;
  name: string;
  type: TeacherDocumentType;
  category: TeacherDocumentCategory;

  fileName: string;
  originalName: string;
  filePath: string;
  fileUrl: string;

  mimeType: string;
  size: number;

  teacherId: string;

  createdAt: string;
  updatedAt: string;
}

export interface UploadTeacherDocumentData {
  name: string;
  category: TeacherDocumentCategory;
  file: File;
}

// =====================================================
// TEACHER
// =====================================================

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;

  status: "ACTIVE" | "INACTIVE";

  joinedDate: string;
  createdAt: string;
  updatedAt: string;

  grades: TeacherGrade[];

  lessons?: TeacherLesson[];
  notes?: TeacherNote[];
  documents?: TeacherDocument[];
}

// =====================================================
// CREATE TEACHER DATA
// =====================================================

export interface CreateTeacherData {
  name: string;
  email: string;
  phone: string;

  status?: "ACTIVE" | "INACTIVE";

  joinedDate?: string;

  gradeIds?: string[];
}

// =====================================================
// UPDATE TEACHER DATA
// =====================================================

export interface UpdateTeacherData {
  name?: string;
  email?: string;
  phone?: string;

  status?: "ACTIVE" | "INACTIVE";

  joinedDate?: string;

  gradeIds?: string[];
}

// =====================================================
// GET ALL TEACHERS
// =====================================================

export const getTeachers = async (): Promise<Teacher[]> => {
  const response = await api.get("/teachers");

  return response.data;
};

// =====================================================
// GET SINGLE TEACHER
// =====================================================

export const getTeacherById = async (id: string): Promise<Teacher> => {
  const response = await api.get(`/teachers/${id}`);

  return response.data;
};

// =====================================================
// CREATE TEACHER
// =====================================================

export const createTeacher = async (
  data: CreateTeacherData,
): Promise<Teacher> => {
  const response = await api.post("/teachers", data);

  return response.data;
};

// =====================================================
// UPDATE TEACHER
// =====================================================

export const updateTeacher = async (
  id: string,
  data: UpdateTeacherData,
): Promise<Teacher> => {
  const response = await api.put(`/teachers/${id}`, data);

  return response.data;
};

// =====================================================
// DELETE TEACHER
// =====================================================

export const deleteTeacher = async (id: string): Promise<void> => {
  await api.delete(`/teachers/${id}`);
};

// =====================================================
// GET ALL DOCUMENTS FOR A TEACHER
// GET /api/teachers/:teacherId/documents
// =====================================================

export const getTeacherDocuments = async (
  teacherId: string,
): Promise<TeacherDocument[]> => {
  const response = await api.get(`/teachers/${teacherId}/documents`);

  return response.data;
};

// =====================================================
// GET SINGLE TEACHER DOCUMENT
// GET /api/teacher-documents/:id
// =====================================================

export const getTeacherDocumentById = async (
  documentId: string,
): Promise<TeacherDocument> => {
  const response = await api.get(`/teacher-documents/${documentId}`);

  return response.data;
};

// =====================================================
// DOWNLOAD TEACHER DOCUMENT
// GET /api/teacher-documents/:id/download
// =====================================================

export const downloadTeacherDocument = async (
  documentId: string,
): Promise<Blob> => {
  const response = await api.get(`/teacher-documents/${documentId}/download`, {
    responseType: "blob",
  });

  return response.data;
};

// =====================================================
// UPLOAD TEACHER DOCUMENT
// POST /api/teachers/:teacherId/documents
// =====================================================

export const uploadTeacherDocument = async (
  teacherId: string,
  data: UploadTeacherDocumentData,
): Promise<TeacherDocument> => {
  const formData = new FormData();

  formData.append("name", data.name);
  formData.append("category", data.category);
  formData.append("file", data.file);

  const response = await api.post(`/teachers/${teacherId}/documents`, formData);

  return response.data.document;
};

// =====================================================
// DELETE TEACHER DOCUMENT
// DELETE /api/teacher-documents/:id
// =====================================================

export const deleteTeacherDocument = async (
  documentId: string,
): Promise<void> => {
  await api.delete(`/teacher-documents/${documentId}`);
};
