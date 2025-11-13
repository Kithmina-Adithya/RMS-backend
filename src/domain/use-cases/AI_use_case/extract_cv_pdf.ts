import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import config from '../../../config/config';
import { ExtractCVsFromRequestUseCase } from '../../interfaces/use-cases/AI/extract_CVs-use-case';
import { ExtractCVDetails } from '../../models/candidate';
import path from 'path';

const AI_BASE_URL = process.env.AI_BASE_URL; // AI base URL
const CV_EXTRACT_ENDPOINT = '/api/extract/cv'; // AI endpoint for CV extraction

export class CVExtractionService implements ExtractCVsFromRequestUseCase {
    async execute(job_profile_id: number, cvFiles: Express.Multer.File[]): Promise<ExtractCVDetails[]> {
        try {
            // Validate all files before processing
            for (const file of cvFiles) {
                const fileExtension = path.extname(file.originalname).toLowerCase();
                if (fileExtension !== '.pdf') {
                    throw new Error(`Invalid file type for ${file.originalname}. Only PDF files are allowed.`);
                }

                if (file.mimetype !== 'application/pdf') {
                    throw new Error(`Invalid MIME type for ${file.originalname}. Only PDF files are allowed.`);
                }
            }

            // Process each CV file separately since AI expects single file
            const allExtractedData: ExtractCVDetails[] = [];

            for (const file of cvFiles) {
                const formData = new FormData();
                
                // AI expects parameter name 'file', not 'cvs'
                // Use file path for disk storage
                formData.append('file', fs.createReadStream(file.path), {
                    filename: file.originalname,
                    contentType: file.mimetype,
                });

                // Make request to AI service for each file
                const AIResponse = await axios.post(`${AI_BASE_URL}${CV_EXTRACT_ENDPOINT}`, formData, {
                    headers: {
                        ...formData.getHeaders(),
                    },
                    timeout: 300000, // 5 minutes timeout for large files
                });
                console.log(`The AI response': `, AIResponse.data);

                // Add job_profile_id and stored filename to each extracted CV detail
                const extractedData = AIResponse.data;
                if (Array.isArray(extractedData)) {
                    extractedData.forEach(cv => {
                        cv.job_profile_id = job_profile_id;
                        cv.stored_cv_filename = file.filename; // Add stored filename
                        cv.stored_cv_path = file.path; // Add full path for reference
                    });
                    allExtractedData.push(...extractedData);
                } else {
                    // If single object returned
                    extractedData.job_profile_id = job_profile_id;
                    extractedData.stored_cv_filename = file.filename; // Add stored filename
                    extractedData.stored_cv_path = file.path; // Add full path for reference
                    allExtractedData.push(extractedData);
                }
            }

            return allExtractedData;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                throw new Error(
                    `AI Service Error: ${error.response?.data?.message || error.message}`
                );
            }
            throw error;
        }
    }
}

export class CleanupService {
    // Clean up temporary files (only for disk storage)
    cleanupFiles(files: Express.Multer.File[]): void {
        files.forEach((file) => {
            // Only try to delete if file.path exists (disk storage)
            if (file.path && fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
        });
    }
}