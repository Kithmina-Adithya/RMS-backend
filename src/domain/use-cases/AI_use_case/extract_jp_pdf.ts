import fs from 'fs';
import path from 'path';
import FormData from 'form-data';
import axios, { AxiosResponse } from 'axios';
import { ExtractJPPDFFromRequestUseCase } from '../../interfaces/use-cases/AI/extract_jp_pdf-use-case';
import { AIModelResponse, JobProfileData } from '../../models/AI-model';
import { ErrorMessages } from '../../../config/error.messages';

// Configuration
const AI_BASE_URL = process.env.AI_BASE_URL;
const AI_EXTRACT_ENDPOINT = '/api/extract/jd';

export class ExtractJPPDF implements ExtractJPPDFFromRequestUseCase {
    async execute(pdfFile: Express.Multer.File, additionalData?: any): Promise<JobProfileData> {
        try {
            // File validation
            const fileExtension = path.extname(pdfFile.originalname).toLowerCase();
            if (fileExtension !== '.pdf') {
                throw new Error('Invalid file type. Only PDF files are allowed.');
            }

            if (pdfFile.mimetype !== 'application/pdf') {
                throw new Error('Invalid file type. Only PDF files are allowed.');
            }

            const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
            if (pdfFile.size > maxSizeInBytes) {
                throw new Error('File size exceeds the maximum limit of 10MB.');
            }

            // Create FormData
            const formData = new FormData();
            formData.append('file', fs.createReadStream(pdfFile.path), {
                filename: pdfFile.originalname,
                contentType: 'application/pdf'
            });

            // Add additional data if provided
            if (additionalData) {
                Object.keys(additionalData).forEach(key => {
                    if (additionalData[key] !== undefined && additionalData[key] !== null) {
                        formData.append(key, additionalData[key].toString());
                    }
                });
            }

            // Configure axios request
            const config = {
                method: 'post',
                url: `${AI_BASE_URL}${AI_EXTRACT_ENDPOINT}`,
                data: formData,
                headers: {
                    ...formData.getHeaders(),
                    'Accept': 'application/json',
                },
                timeout: 60000,
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
            };

            // Send request to AI model
            console.log(`Sending PDF to AI model: ${config.url}`);
            const response = await axios(config);

            console.log('Received response from AI model:', JSON.stringify(response.data, null, 2));

            // Handle AI model response
            if (response.status === 200 && response.data) {
                const extractedData = response.data;

                // Transform the nested structure to a format suitable for frontend
                const transformedData: JobProfileData = {
                    Knowledge: {
                        degree_levels: extractedData.Knowledge?.degree_levels || [],
                        fields: extractedData.Knowledge?.fields || [],
                        domain_knowledge: extractedData.Knowledge?.domain_knowledge || [],
                        nice_to_have: extractedData.Knowledge?.nice_to_have || []
                    },
                    Skills: {
                        categories: extractedData.Skills?.categories || [],
                        flat: extractedData.Skills?.flat || []
                    },
                    Values: extractedData.Values || [],
                    Experience: {
                        requirements: extractedData.Experience?.requirements || [],
                        responsibilities: extractedData.Experience?.responsibilities || []
                    },
                    Certifications: extractedData.Certifications || [],
                    Additional: {
                        department: extractedData.Additional?.department || null,
                        designation: extractedData.Additional?.designation || null,
                        reports_to: extractedData.Additional?.reports_to || null,
                        supervises: extractedData.Additional?.supervises || [],
                        authority: extractedData.Additional?.authority || [],
                        substitute_for: extractedData.Additional?.substitute_for || null,
                        tools_platforms: extractedData.Additional?.tools_platforms || [],
                        cloud: extractedData.Additional?.cloud || [],
                        links: extractedData.Additional?.links || [],
                        other: extractedData.Additional?.other || []
                    }
                };

                // Log what sections were successfully extracted
                const extractedSections = [];
                if (transformedData.Knowledge.domain_knowledge.length > 0) extractedSections.push('Knowledge');
                if (transformedData.Skills.flat.length > 0) extractedSections.push('Skills');
                if (transformedData.Values.length > 0) extractedSections.push('Values');
                if (transformedData.Experience.responsibilities.length > 0) extractedSections.push('Experience');
                if (transformedData.Certifications.length > 0) extractedSections.push('Certifications');
                if (transformedData.Additional.tools_platforms.length > 0) extractedSections.push('Additional');

                if (extractedSections.length === 0) {
                    throw new Error('No job profile data could be extracted from the PDF');
                }

                return transformedData;
            } else {
                const errorMessage = response.data?.error || response.data?.message || 'AI model failed to process the PDF';
                throw new Error(`AI model error: ${errorMessage}`);
            }

        } catch (error: any) {
            // Handle different types of errors
            if (axios.isAxiosError(error)) {
                if (error.code === ErrorMessages.E17) {
                    throw new Error('Unable to connect to AI model server. Please check if the AI service is running.');
                } else if (error.code === ErrorMessages.E18) {
                    throw new Error('Request to AI model timed out. The PDF might be too large or complex to process.');
                } else if (error.response) {
                    const statusCode = error.response.status;
                    const errorData = error.response.data;

                    console.error('Full error response:', JSON.stringify(errorData, null, 2));

                    let errorMessage = `AI model server error (${statusCode})`;
                    if (errorData && typeof errorData === 'object') {
                        if (errorData.error) {
                            errorMessage += `: ${errorData.error}`;
                        } else if (errorData.message) {
                            errorMessage += `: ${errorData.message}`;
                        }
                    } else if (typeof errorData === 'string') {
                        errorMessage += `: ${errorData}`;
                    }

                    throw new Error(errorMessage);
                } else {
                    throw new Error(`Network error while connecting to AI model: ${error.message}`);
                }
            } else if (error instanceof Error) {
                throw error;
            } else {
                throw new Error('Unknown error occurred while processing the PDF');
            }
        }
    }
}