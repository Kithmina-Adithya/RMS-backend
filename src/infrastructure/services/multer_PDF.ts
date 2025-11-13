import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Disk storage for Job Profile PDFs (keeping your existing setup)
const uploadsDir = path.join(__dirname, '../../uploads/JBs_PDF');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: function (req: any, file: any, cb: any) {
    cb(null, uploadsDir);
  },
  filename: function (req: any, file: any, cb: any) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'job-profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Disk storage for Candidate CVs (organized by job profile)
const cvDiskStorage = multer.diskStorage({
  destination: function (req: any, file: any, cb: any) {
    // Get job_profile_id from request body
    const jobProfileId = req.body.job_profile_id;
    
    if (!jobProfileId) {
      return cb(new Error('job_profile_id is required'), '');
    }
    
    // Create folder structure: stored_cvs/job_profile_{id}/
    const cvDir = path.join(__dirname, `../../stored_cvs/job_profile_${jobProfileId}`);
    
    if (!fs.existsSync(cvDir)) {
      fs.mkdirSync(cvDir, { recursive: true });
    }
    
    cb(null, cvDir);
  },
  filename: function (req: any, file: any, cb: any) {
    // Generate unique filename: cv-{timestamp}-{random}.pdf
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const sanitizedOriginalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, 'cv-' + uniqueSuffix + '-' + sanitizedOriginalName);
  }
});

// PDF file filter
const fileFilter = (req: any, file: any, cb: any) => {
    // Accept only PDF files
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'), false);
    }
};

// Job Profile PDF upload - uses disk storage
const jobProfilePDF = multer({
    storage: diskStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

// Candidate CVs upload - uses disk storage with job profile folders
const candidateCVs = multer({
    storage: cvDiskStorage,  // Changed to disk storage with job profile folders
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB per file
        files: 20 // Max 20 files
    }
});

export { jobProfilePDF, candidateCVs };