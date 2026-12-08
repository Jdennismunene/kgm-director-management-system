import type { Request, Response } from "express";
import prisma from "../lib/prisma.js";
import fs from "fs";
import path from "path";

// =====================================================
// HELPERS
// =====================================================

const getParam = (value: unknown): string | null => {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  return null;
};

const getDocumentType = (mimeType: string): "PDF" | "JPG" | "PNG" | null => {
  switch (mimeType) {
    case "application/pdf":
      return "PDF";
    case "image/jpeg":
      return "JPG";
    case "image/png":
      return "PNG";
    default:
      return null;
  }
};

const getDocumentCategory = (
  category: unknown,
):
  | "IDENTIFICATION"
  | "CONSENT"
  | "PHOTO"
  | "MEDICAL"
  | "EDUCATION"
  | "OTHER" => {
  const allowedCategories = [
    "IDENTIFICATION",
    "CONSENT",
    "PHOTO",
    "MEDICAL",
    "EDUCATION",
    "OTHER",
  ];

  if (
    typeof category === "string" &&
    allowedCategories.includes(category.toUpperCase())
  ) {
    return category.toUpperCase() as
      | "IDENTIFICATION"
      | "CONSENT"
      | "PHOTO"
      | "MEDICAL"
      | "EDUCATION"
      | "OTHER";
  }

  return "OTHER";
};

// Delete a stored file. A missing file is treated as already deleted.
const deletePhysicalFile = async (filePath: string): Promise<void> => {
  try {
    await fs.promises.unlink(path.resolve(filePath));
  } catch (error) {
    const fileError = error as NodeJS.ErrnoException;

    if (fileError.code !== "ENOENT") {
      throw error;
    }
  }
};

// =====================================================
// GET ALL DOCUMENTS FOR A TEACHER
// GET /api/teachers/:teacherId/documents
// =====================================================

export const getTeacherDocuments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const teacherId = getParam(req.params.teacherId);

    if (!teacherId) {
      res.status(400).json({ message: "Teacher ID is required." });
      return;
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
      select: { id: true },
    });

    if (!teacher) {
      res.status(404).json({ message: "Teacher not found." });
      return;
    }

    const documents = await prisma.teacherDocument.findMany({
      where: { teacherId },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json(documents);
  } catch (error) {
    console.error("Get teacher documents error:", error);

    res.status(500).json({
      message: "Failed to retrieve teacher documents.",
    });
  }
};

// =====================================================
// GET A SINGLE TEACHER DOCUMENT
// GET /api/teacher-documents/:id
// =====================================================

export const getTeacherDocumentById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = getParam(req.params.id);

    if (!id) {
      res.status(400).json({ message: "Document ID is required." });
      return;
    }

    const document = await prisma.teacherDocument.findUnique({
      where: { id },
    });

    if (!document) {
      res.status(404).json({ message: "Teacher document not found." });
      return;
    }

    res.status(200).json(document);
  } catch (error) {
    console.error("Get teacher document error:", error);

    res.status(500).json({
      message: "Failed to retrieve teacher document.",
    });
  }
};

// =====================================================
// DOWNLOAD TEACHER DOCUMENT
// GET /api/teacher-documents/:id/download
// =====================================================

export const downloadTeacherDocument = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = getParam(req.params.id);

    if (!id) {
      res.status(400).json({ message: "Document ID is required." });
      return;
    }

    const document = await prisma.teacherDocument.findUnique({
      where: { id },
    });

    if (!document) {
      res.status(404).json({
        message: "Teacher document not found.",
      });
      return;
    }

    const filePath = path.resolve(document.filePath);

    try {
      await fs.promises.access(filePath);
    } catch {
      res.status(404).json({
        message: "The document file could not be found on the server.",
      });
      return;
    }

    const downloadName = path.basename(
      document.originalName || document.fileName,
    );

    res.download(filePath, downloadName, (error) => {
      if (error) {
        console.error("Teacher document download error:", error);

        if (!res.headersSent) {
          res.status(500).json({
            message: "Failed to download teacher document.",
          });
        }
      }
    });
  } catch (error) {
    console.error("Download teacher document error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Failed to download teacher document.",
      });
    }
  }
};

// =====================================================
// UPLOAD TEACHER DOCUMENT
// POST /api/teachers/:teacherId/documents
// =====================================================

export const uploadTeacherDocument = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const uploadedFile = req.file;

  try {
    const teacherId = getParam(req.params.teacherId);

    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";

    if (!teacherId) {
      res.status(400).json({
        message: "Teacher ID is required.",
      });
      return;
    }

    if (!name) {
      res.status(400).json({
        message: "Document name is required.",
      });
      return;
    }

    if (!uploadedFile) {
      res.status(400).json({
        message: "Please select a document to upload.",
      });
      return;
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
      select: { id: true },
    });

    if (!teacher) {
      await deletePhysicalFile(uploadedFile.path);

      res.status(404).json({
        message: "Teacher not found.",
      });
      return;
    }

    const type = getDocumentType(uploadedFile.mimetype);

    if (!type) {
      await deletePhysicalFile(uploadedFile.path);

      res.status(400).json({
        message: "Only PDF, JPG, and PNG files are supported.",
      });
      return;
    }

    const category = getDocumentCategory(req.body.category);

    const document = await prisma.teacherDocument.create({
      data: {
        name,
        type,
        category,
        fileName: uploadedFile.filename,
        originalName: uploadedFile.originalname,
        filePath: uploadedFile.path,
        fileUrl: `${req.protocol}://${req.get("host")}/uploads/documents/${uploadedFile.filename}`,
        mimeType: uploadedFile.mimetype,
        size: uploadedFile.size,
        teacherId,
      },
    });

    res.status(201).json({
      message: "Teacher document uploaded successfully.",
      document,
    });
  } catch (error) {
    if (uploadedFile) {
      try {
        await deletePhysicalFile(uploadedFile.path);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up uploaded teacher document:",
          cleanupError,
        );
      }
    }

    console.error("Upload teacher document error:", error);

    res.status(500).json({
      message: "Failed to upload teacher document.",
    });
  }
};

// =====================================================
// DELETE TEACHER DOCUMENT
// DELETE /api/teacher-documents/:id
// =====================================================

export const deleteTeacherDocument = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = getParam(req.params.id);

    if (!id) {
      res.status(400).json({
        message: "Document ID is required.",
      });
      return;
    }

    const document = await prisma.teacherDocument.findUnique({
      where: { id },
    });

    if (!document) {
      res.status(404).json({
        message: "Teacher document not found.",
      });
      return;
    }

    // Remove the physical file first.
    await deletePhysicalFile(document.filePath);

    // Then remove its database record.
    await prisma.teacherDocument.delete({
      where: { id },
    });

    res.status(200).json({
      message: "Teacher document and stored file deleted successfully.",
    });
  } catch (error) {
    console.error("Delete teacher document error:", error);

    res.status(500).json({
      message: "Failed to delete teacher document.",
    });
  }
};
