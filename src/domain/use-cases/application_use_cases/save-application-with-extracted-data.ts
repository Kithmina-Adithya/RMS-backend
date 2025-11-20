import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { CreateApplicationUseCase } from "../../interfaces/use-cases/application/create-application-use-case";
import { ApplicationData, CreateApplicationRequest } from "../../models/applications";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { ErrorMessages } from "../../../config/error.messages";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { AIScoringServiceImpl } from "../AI_use_case/ai_score_candidate";
import { CVExtractionResponse } from "../../models/AI-score";
import * as fs from 'fs';
import * as path from 'path';

export class SaveApplicationWithExtractedDataUseCase {
    applicationRepository: ApplicationRepository;
    jobProfileRepository: JobProfileDataSource;
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    candidateRepository: CandidateRepository;
    aiScoringService: AIScoringServiceImpl;

    constructor(
        applicationRepository: ApplicationRepository, 
        jobProfileRepository: JobProfileDataSource, 
        userRepository: UserRepository, 
        activityLogService: ActivityLogService, 
        candidateRepository: CandidateRepository, 
        aiScoringService: AIScoringServiceImpl
    ) {
        this.applicationRepository = applicationRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.candidateRepository = candidateRepository;
        this.aiScoringService = aiScoringService;
    }

    async execute(
        applicationData: CreateApplicationRequest
    ): Promise<ApplicationData> {
        // Basic validation
        if (!applicationData.name || !applicationData.email || !applicationData.phone_number || 
            !applicationData.job_profile_id || !applicationData.performedByUserId) {
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // Validate that extracted data is provided
        if (!applicationData.extractedData) {
            throw new BadRequestError(
                ErrorCodes.E26,
                "Extracted CV data is required.",
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the job profile exists
        const jobProfileExists = await this.jobProfileRepository.findById(applicationData.job_profile_id);
        if (!jobProfileExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Job profile does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // Get the vacancy details for the job profile - if there are no vacancies available then set vacancy_id to null
        const vacancyDetails = await this.jobProfileRepository.findVacancyDetails(applicationData.job_profile_id);
        if (vacancyDetails) {
            applicationData.vacancy_id = vacancyDetails.vacancy_id;
        }

        // Check the performedByUserId is valid
        // const isValidUser = await this.userRepository.findById(applicationData.performedByUserId);
        // if (!isValidUser) {
        //     throw new BadRequestError(
        //         ErrorCodes.E8,
        //         "User does not exist",
        //         true,
        //         ErrorTypes.DATA
        //     );
        // }

        // Check the candidate email exists for the given job profile
        const candidateExistsByEmail = await this.applicationRepository.findByCandidateEmailAndPhone(
            applicationData.email,
            applicationData.phone_number, 
            applicationData.job_profile_id
        );
        if (candidateExistsByEmail) {
            throw new BadRequestError(
                ErrorCodes.E2,
                `Candidate with email ${applicationData.email} already exists for the given job profile`,
                true,
                ErrorTypes.DATA
            );
        }
        console.log(candidateExistsByEmail);

        try {
            // Store the extracted CV data as JSON file
            const extractionsDir = path.join(__dirname, `../../../stored_cvs/extractions/job_profile_${applicationData.job_profile_id}`);
            if (!fs.existsSync(extractionsDir)) {
                fs.mkdirSync(extractionsDir, { recursive: true });
            }

            const timestamp = Date.now();
            const extractionFileName = `extraction-${timestamp}-${applicationData.email.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
            const extractionFilePath = path.join(extractionsDir, extractionFileName);
            
            // Write the extracted data to JSON file
            fs.writeFileSync(extractionFilePath, JSON.stringify(applicationData.extractedData, null, 2), 'utf-8');
            
            // Set the cv_storage_key to the path of the extraction JSON
            applicationData.cv_storage_key = extractionFilePath;
            
            // Set the CV_PDF_link to the stored CV path if available
            if (applicationData.stored_cv_path) {
                applicationData.CV_PDF_link = applicationData.stored_cv_path;
            }

            // Create the candidate record
            const candidateData = await this.candidateRepository.create(applicationData);

            // Create the application record (without scores initially)
            const applicationRecord = await this.applicationRepository.create(
                candidateData,
                applicationData
            );

            if (!applicationRecord) {
                throw new BadRequestError(
                    ErrorCodes.E14,
                    "Failed to create application",
                    true,
                    ErrorTypes.DATA
                );
            }

            // Log success
            this.activityLogService.logCandidateAction(
                applicationData.performedByUserId,
                candidateData.candidate_id,
                ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATED,
                `Successfully created application for candidate ${applicationData.email} for job profile ID ${applicationData.job_profile_id}`
            );

            // Start AI scoring in the background (don't await)
            this.performAIScoring(
                applicationRecord.application_id,
                applicationData.job_profile_id,
                applicationData.extractedData,
                extractionFilePath,
                applicationData.performedByUserId,
                candidateData.candidate_id
            ).catch(error => {
                console.error('Background AI scoring failed:', error);
                // Log the failure but don't throw - application was already created successfully
                this.activityLogService.logCandidateAction(
                    applicationData.performedByUserId,
                    candidateData.candidate_id,
                    ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATION_FAILED,
                    `AI scoring failed for application ${applicationRecord.application_id}: ${error.message}`
                );
            });

            return applicationRecord;

        } catch (error: any) {
            // Log failure
            this.activityLogService.logCandidateAction(
                applicationData.performedByUserId,
                0,
                ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATION_FAILED,
                `Failed to create application for candidate ${applicationData.email}: ${error.message}`
            );

            throw error;
        }
    }

    /**
     * Perform AI scoring in the background
     * This method uses the extracted CV data directly for scoring
     */
    private async performAIScoring(
        applicationId: number,
        jobProfileId: number,
        extractedData: any,
        extractionFilePath: string,
        performedByUserId: number,
        candidateId: number
    ): Promise<void> {
        try {
            // Use the extracted data directly (already in memory)
            const cvExtractionData: CVExtractionResponse = extractedData;

            // Prepare job profile JSON
            const jobProfileJson = await this.aiScoringService.prepareJobProfileJson(jobProfileId);

            console.log('Sending data to AI scoring service...');
            console.log('CV data keys:', Object.keys(cvExtractionData));
            console.log('Job profile data keys:', Object.keys(jobProfileJson));

            // Score the candidate
            const scoringResponse = await this.aiScoringService.scoreCandidate(
                cvExtractionData,
                jobProfileJson
            );

            console.log('AI Scoring response received:', {
                hasOverallScore: !!scoringResponse?.overall_score,
                hasSectionScores: !!scoringResponse?.section_scores,
                sectionScoreKeys: scoringResponse?.section_scores ? Object.keys(scoringResponse.section_scores) : []
            });

            // Validate scoring response structure
            if (!scoringResponse || !scoringResponse.section_scores) {
                throw new Error('Invalid scoring response: missing section_scores');
            }

            // Safely extract scores with defaults
            const knowledgeScore = scoringResponse.section_scores.Knowledge?.score ?? 0;
            const skillScore = scoringResponse.section_scores.Skills?.score ?? 0;
            const valueScore = scoringResponse.section_scores.Values?.score ?? 0;
            const experienceScore = scoringResponse.section_scores.Experience?.score ?? 0;
            const certificationScore = scoringResponse.section_scores.Certifications?.score ?? 0;

            // Update application with scores
            await this.applicationRepository.updateScores(applicationId, {
                knowledge_score: knowledgeScore * 100,
                skill_score: skillScore * 100,
                value_score: valueScore * 100,
                experience_score: experienceScore * 100,
                certification_score: certificationScore * 100,
                AI_report_link: extractionFilePath // Store the path to the extraction JSON
            });

            // Log successful scoring
            this.activityLogService.logCandidateAction(
                performedByUserId,
                candidateId,
                ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATED,
                `AI scoring completed for application ${applicationId}. Overall score: ${scoringResponse.overall_score || 0}`
            );

            console.log(`AI Scoring completed for application ${applicationId}:`, {
                overall_score: scoringResponse.overall_score || 0,
                knowledge: knowledgeScore * 100,
                skills: skillScore * 100,
                values: valueScore * 100,
                experience: experienceScore * 100,
                certifications: certificationScore * 100
            });

        } catch (error: any) {
            console.error('Error in performAIScoring:', error);
            throw error;
        }
    }
}
