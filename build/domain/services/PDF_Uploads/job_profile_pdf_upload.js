"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobProfilePdfService = void 0;
const fs_1 = __importDefault(require("fs"));
const cloudinary_1 = require("../../../infrastructure/connection/cloudinary");
class JobProfilePdfService {
    uploadJobProfilePdf(data) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            const { job_profile_title, file } = data;
            try {
                // Validate file type
                const fileExtension = (_a = file.originalname.split('.').pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase();
                if (fileExtension !== 'pdf') {
                    if (fs_1.default.existsSync(file.path)) {
                        fs_1.default.unlinkSync(file.path);
                    }
                    throw new Error('Only PDF files are allowed');
                }
                // Upload to Cloudinary
                const safeTitle = job_profile_title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
                const publicId = `job_profiles/${safeTitle}-${Date.now()}`;
                const cloudinaryResponse = yield cloudinary_1.cloudinary.uploader.upload(file.path, {
                    folder: 'job_profiles',
                    resource_type: "raw",
                    public_id: publicId,
                    use_filename: false,
                    unique_filename: true
                });
                // Clean up temporary file
                if (fs_1.default.existsSync(file.path)) {
                    fs_1.default.unlinkSync(file.path);
                }
                return {
                    pdf_file_path: cloudinaryResponse.secure_url,
                    pdf_file_name: file.originalname,
                    cloudinary_public_id: cloudinaryResponse.public_id,
                    file_size: file.size,
                    upload_timestamp: new Date().toISOString()
                };
            }
            catch (error) {
                // Clean up file on error
                if (fs_1.default.existsSync(file.path)) {
                    fs_1.default.unlinkSync(file.path);
                }
                // Handle Cloudinary specific errors
                if ((_b = error.error) === null || _b === void 0 ? void 0 : _b.http_code) {
                    throw this.handleCloudinaryError(error);
                }
                throw error;
            }
        });
    }
    handleCloudinaryError(cloudinaryError) {
        var _a, _b, _c;
        let errorMessage = "Failed to upload file to cloud storage";
        if (((_a = cloudinaryError.error) === null || _a === void 0 ? void 0 : _a.http_code) === 401) {
            errorMessage = "Cloudinary authentication failed. Check your API credentials.";
        }
        else if (((_b = cloudinaryError.error) === null || _b === void 0 ? void 0 : _b.http_code) === 404) {
            errorMessage = "Cloudinary configuration error. Check your cloud name.";
        }
        else if ((_c = cloudinaryError.message) === null || _c === void 0 ? void 0 : _c.includes('Invalid JSON')) {
            errorMessage = "Cloudinary configuration error. Please verify your credentials.";
        }
        const error = new Error(errorMessage);
        error.originalError = cloudinaryError;
        throw error;
    }
}
exports.JobProfilePdfService = JobProfilePdfService;
