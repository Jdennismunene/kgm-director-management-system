import { Router } from "express";

import {
  getDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
} from "../controllers/documentController.js";

import {
  getTeacherDocuments,
  getTeacherDocumentById,
  downloadTeacherDocument,
  uploadTeacherDocument,
  deleteTeacherDocument,
} from "../controllers/teacherDocumentController.js";

import uploadDocument from "../middlewares/uploadDocument.js";

const router = Router();

// =====================================================
// CHILD DOCUMENT ROUTES
// =====================================================

router.get("/children/:childId/documents", getDocuments);
router.get("/documents/:id", getDocumentById);

router.post(
  "/children/:childId/documents",
  uploadDocument.single("file"),
  createDocument,
);

router.put("/documents/:id", uploadDocument.single("file"), updateDocument);

router.delete("/documents/:id", deleteDocument);

// =====================================================
// TEACHER DOCUMENT ROUTES
// =====================================================

router.get("/teachers/:teacherId/documents", getTeacherDocuments);

router.get("/teacher-documents/:id", getTeacherDocumentById);

// Download must be registered as a separate route.
router.get("/teacher-documents/:id/download", downloadTeacherDocument);

router.post(
  "/teachers/:teacherId/documents",
  uploadDocument.single("file"),
  uploadTeacherDocument,
);

router.delete("/teacher-documents/:id", deleteTeacherDocument);

export default router;
