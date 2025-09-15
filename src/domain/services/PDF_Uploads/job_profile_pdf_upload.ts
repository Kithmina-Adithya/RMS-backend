import fs from 'fs';
import { cloudinary } from '../../../infrastructure/connection/cloudinary';

export interface JobProfilePdfData {
    job_profile_title: string;
    file: Express.Multer.File;
}

export interface JobProfilePdfUploadResponse {
    pdf_file_path: string;
    pdf_file_name: string;
    cloudinary_public_id: string;
    file_size: number;
    upload_timestamp: string;
}

export class JobProfilePdfService {
    async uploadJobProfilePdf(data: JobProfilePdfData): Promise<JobProfilePdfUploadResponse> {
        const { job_profile_title, file } = data;

        try {
            // Validate file type
            const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
            if (fileExtension !== 'pdf') {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
                throw new Error('Only PDF files are allowed');
            }

            // Upload to Cloudinary
            const safeTitle = job_profile_title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
            const publicId = `job_profiles/${safeTitle}-${Date.now()}`;

            const cloudinaryResponse = await cloudinary.uploader.upload(file.path, {
                folder: 'job_profiles',
                resource_type: "raw",
                public_id: publicId,
                use_filename: false,
                unique_filename: true
            });

            // Clean up temporary file
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }

            return {
                pdf_file_path: cloudinaryResponse.secure_url,
                pdf_file_name: file.originalname,
                cloudinary_public_id: cloudinaryResponse.public_id,
                file_size: file.size,
                upload_timestamp: new Date().toISOString()
            };

        } catch (error) {
            // Clean up file on error
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
            
            // Handle Cloudinary specific errors
            if ((error as any).error?.http_code) {
                throw this.handleCloudinaryError(error);
            }
            
            throw error;
        }
    }

    private handleCloudinaryError(cloudinaryError: any): never {
        let errorMessage = "Failed to upload file to cloud storage";
        
        if (cloudinaryError.error?.http_code === 401) {
            errorMessage = "Cloudinary authentication failed. Check your API credentials.";
        } else if (cloudinaryError.error?.http_code === 404) {
            errorMessage = "Cloudinary configuration error. Check your cloud name.";
        } else if (cloudinaryError.message?.includes('Invalid JSON')) {
            errorMessage = "Cloudinary configuration error. Please verify your credentials.";
        }

        const error = new Error(errorMessage);
        (error as any).originalError = cloudinaryError;
        throw error;
    }
}