import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');

// Create upload directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed file types for idea attachments
const ALLOWED_TYPES = {
  'application/pdf': 'pdf',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/msword': 'doc',
};

// Configure Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  },
});

// File filter for type validation
const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    const allowedMimes = Object.keys(ALLOWED_TYPES).join(', ');
    cb(
      new Error(
        `Invalid file type: ${file.mimetype}. Allowed types: ${allowedMimes}`
      )
    );
  }
};

// Configure multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || 5242880), // 5MB default
  },
});

/**
 * Middleware for single file upload (for idea submissions)
 * Field name: 'attachment'
 */
export const uploadSingleFile = upload.single('attachment');

/**
 * Middleware for multiple file uploads (if needed in future)
 */
export const uploadMultipleFiles = upload.array('attachments', 5);

/**
 * Optional file upload middleware - doesn't error if no file provided
 */
export function optionalFileUpload(req, res, next) {
  uploadSingleFile(req, res, (err) => {
    // If upload fails, continue without file (for optional uploads)
    if (err) {
      console.warn('File upload warning:', err.message);
      // Don't attach file to request
      req.file = null;
      return next();
    }
    next();
  });
}

/**
 * Required file upload middleware - errors if no file provided
 */
export function requiredFileUpload(req, res, next) {
  uploadSingleFile(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        error: 'File upload failed',
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        error: 'Missing file',
        message: 'File attachment is required',
      });
    }

    next();
  });
}

export default {
  uploadSingleFile,
  uploadMultipleFiles,
  optionalFileUpload,
  requiredFileUpload,
};
