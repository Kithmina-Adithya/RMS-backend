import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import config from '../../../config/config';
import { ExtractCVsFromRequestUseCase } from '../../interfaces/use-cases/AI/extract_CVs-use-case';
import { ExtractCVDetails } from '../../models/candidate';
import { AwardIcon } from 'lucide-react';
import path from 'path/win32';

const AI_BASE_URL = config.AI_BASE_URL; // AI base URL
const CV_EXTRACT_ENDPOINT = '/extract/applications'; // AI endpoint for CV extraction

export class CVExtractionService implements ExtractCVsFromRequestUseCase {
    async execute(job_profile_id: number, cvFiles: Express.Multer.File[]): Promise<ExtractCVDetails[]> {
        try {
            const formData = new FormData();
        
            // Add job_profile_id to form data
            formData.append('job_profile_id', job_profile_id.toString());

            // check file extentions and mime types
            const fileExtension = path.extname(cvFiles[0].originalname).toLowerCase();
            if(fileExtension !== ".pdf"){
                throw new Error('Invalid file type. Only PDF files are allowed.');
            }

            // Check MIME type
            if(cvFiles[0].mimetype !== 'application/pdf'){
                throw new Error('Invalid file type. Only PDF files are allowed.');
            }

            // Add all CV files to form data
            cvFiles.forEach((file, index) => {
                formData.append('cvs', fs.createReadStream(file.path), {
                    filename: file.originalname,
                    contentType: file.mimetype
                });
            });

            // Make request to AI service
            // const AIResponse = await axios.post(`${AI_BASE_URL}${CV_EXTRACT_ENDPOINT}`, formData, {
            //     headers: {
            //                 ...formData.getHeaders(),
            //             },
            //             timeout: 300000, // 5 minutes timeout for large files
            //     });

            // Give Some Sample Data, for the response
            const sampleData: ExtractCVDetails[] = [
                {
                    name: "John Doe",
                    email: "john.doe@example.com",
                    phone_number: "+1234567890",
                    job_profile_id: job_profile_id,
                },
                {
                    name: "Jane Smith",
                    email: "jane.smith@example.com",
                    phone_number: "+0987654321",
                    job_profile_id: job_profile_id,
                }
            ];
            // return AIResponse.data;
            return sampleData;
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
    // Clean up temporary files
    cleanupFiles(files: Express.Multer.File[]): void {
        files.forEach((file) => {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
        });
    }
}

