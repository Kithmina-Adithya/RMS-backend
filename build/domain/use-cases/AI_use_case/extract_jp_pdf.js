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
exports.ExtractJPPDF = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const form_data_1 = __importDefault(require("form-data"));
const axios_1 = __importDefault(require("axios"));
const error_messages_1 = require("../../../config/error.messages");
// Configuration
const AI_BASE_URL = process.env.AI_BASE_URL || 'http://localhost:5000'; // Replace with your AI server URL
const AI_EXTRACT_ENDPOINT = '/JobProfile/Extract';
class ExtractJPPDF {
    execute(pdfFile, additionalData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Check file extension
                const fileExtension = path_1.default.extname(pdfFile.originalname).toLowerCase();
                if (fileExtension !== '.pdf') {
                    throw new Error('Invalid file type. Only PDF files are allowed.');
                }
                // Check MIME type
                if (pdfFile.mimetype !== 'application/pdf') {
                    throw new Error('Invalid file type. Only PDF files are allowed.');
                }
                // Check file size (optional - adjust as needed, e.g., 10MB limit)
                const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
                if (pdfFile.size > maxSizeInBytes) {
                    throw new Error('File size exceeds the maximum limit of 10MB.');
                }
                // Create FormData for multipart/form-data request
                const formData = new form_data_1.default();
                // Add the PDF file to form data
                formData.append('job_profile_pdf', fs_1.default.createReadStream(pdfFile.path), {
                    filename: pdfFile.originalname,
                    contentType: 'application/pdf'
                });
                // add additional data if provided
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
                    headers: Object.assign(Object.assign({}, formData.getHeaders()), { 'Accept': 'application/json' }),
                    timeout: 60000,
                    maxContentLength: Infinity,
                    maxBodyLength: Infinity,
                };
                // Send request to AI model
                console.log(`Sending PDF to AI model: ${config.url}`);
                // const response: AxiosResponse<AIModelResponse> = await axios(config);
                // for testing without AI server, simulate a response
                const response = {
                    data: {
                        success: true,
                        data: {
                            Knowledge: [
                                'Data Analysis and Statistical Methods',
                                'Machine Learning Algorithms',
                                'Database Management Systems',
                                'Software Development Lifecycle'
                            ],
                            Skills: [
                                'Python Programming',
                                'SQL Database Queries',
                                'Project Management',
                                'Team Leadership',
                                'Problem Solving'
                            ],
                            Values: [
                                'Innovation and Continuous Learning',
                                'Collaboration and Teamwork',
                                'Quality and Excellence'
                            ],
                            Experience: [
                                '5+ years in software development',
                                'Led cross-functional teams of 8+ members',
                                'Implemented data-driven solutions for business optimization'
                            ],
                            Certifications: [
                                'AWS Certified Solutions Architect',
                                'Project Management Professional (PMP)',
                                'Certified Scrum Master'
                            ]
                        },
                        message: 'Mock response - AI server not connected'
                    },
                    status: 200,
                    statusText: 'OK',
                    headers: {},
                    config: {}
                };
                // Handle AI model response
                if (response.status === 200 && response.data.success) {
                    if (!response.data.data) {
                        throw new Error('AI model returned success but no data was extracted');
                    }
                    // Validate that we have the expected sections
                    const extractedData = response.data.data;
                    const expectedSections = ['Knowledge', 'Skills', 'Values', 'Experience', 'Certifications'];
                    // Log what sections were found
                    const foundSections = expectedSections.filter(section => extractedData[section] &&
                        Array.isArray(extractedData[section]) &&
                        extractedData[section].length > 0);
                    console.log(`Successfully extracted sections: ${foundSections.join(', ')}`);
                    if (foundSections.length === 0) {
                        throw new Error('No job profile data could be extracted from the PDF');
                    }
                    return extractedData;
                }
                else {
                    // Handle unsuccessful response
                    const errorMessage = response.data.error || response.data.message || 'AI model failed to process the PDF';
                    throw new Error(`AI model error: ${errorMessage}`);
                }
            }
            catch (error) {
                // Handle different types of errors
                if (axios_1.default.isAxiosError(error)) {
                    if (error.code === error_messages_1.ErrorMessages.E17) {
                        throw new Error('Unable to connect to AI model server. Please check if the AI service is running.');
                    }
                    else if (error.code === error_messages_1.ErrorMessages.E18) {
                        throw new Error('Request to AI model timed out. The PDF might be too large or complex to process.');
                    }
                    else if (error.response) {
                        // Server responded with error status
                        const statusCode = error.response.status;
                        const errorData = error.response.data;
                        let errorMessage = `AI model server error (${statusCode})`;
                        if (errorData && typeof errorData === 'object') {
                            if (errorData.error) {
                                errorMessage += `: ${errorData.error}`;
                            }
                            else if (errorData.message) {
                                errorMessage += `: ${errorData.message}`;
                            }
                        }
                        else if (typeof errorData === 'string') {
                            errorMessage += `: ${errorData}`;
                        }
                        throw new Error(errorMessage);
                    }
                    else {
                        // Network error or other axios error
                        throw new Error(`Network error while connecting to AI model: ${error.message}`);
                    }
                }
                else if (error instanceof Error) {
                    throw error;
                }
                else {
                    throw new Error('Unknown error occurred while processing the PDF');
                }
            }
        });
    }
}
exports.ExtractJPPDF = ExtractJPPDF;
