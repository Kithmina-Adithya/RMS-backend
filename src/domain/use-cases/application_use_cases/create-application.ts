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

export class CreateApplicationImpl implements CreateApplicationUseCase {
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
        applicationData: CreateApplicationRequest,
        cvFiles: Express.Multer.File[]
    ): Promise<ApplicationData> {
        // Basic validation
        if (!applicationData.name || !applicationData.email || !applicationData.phone_number || !applicationData.job_profile_id || !applicationData.performedByUserId) {
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the required CV files are provided
        if (!cvFiles || cvFiles.length === 0) {
            throw new BadRequestError(
                ErrorCodes.E26,
                "CV file is required.",
                true,
                ErrorTypes.DATA
            );
        }

        // Check the job profile exists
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
        const isValidUser = await this.userRepository.findById(applicationData.performedByUserId);
        if (!isValidUser) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "User does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // Check the candidate email exists for the given job profile
        // const candidateExistsByEmail = await this.applicationRepository.findByCandidateEmail(applicationData.email, applicationData.job_profile_id);
        // if (candidateExistsByEmail) {
        //     throw new BadRequestError(
        //         ErrorCodes.E2,
        //         `Candidate with email ${applicationData.email} already exists for the given job profile`,
        //         true,
        //         ErrorTypes.DATA
        //     );
        // }

        // Check the phone number exists for the given job profile
        const candidateExistsByPhone = await this.applicationRepository.findByCandidatePhoneNumber(applicationData.phone_number, applicationData.job_profile_id);
        if (candidateExistsByPhone) {
            throw new BadRequestError(
                ErrorCodes.E2,
                `Candidate with phone number ${applicationData.phone_number} already exists for the given job profile`,
                true,
                ErrorTypes.DATA
            );
        }

        try {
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
                applicationData.cv_storage_key,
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
     * This method retrieves the stored CV extraction data and job profile,
     * sends them to the AI service for scoring, and updates the application with scores
     */
    private async performAIScoring(
        applicationId: number,
        jobProfileId: number,
        cvStorageKey: string | undefined,
        performedByUserId: number,
        candidateId: number
    ): Promise<void> {
        try {
            if (!cvStorageKey) {
                throw new Error('CV storage key is missing');
            }

            // Read the stored CV extraction JSON
            const fs = require('fs');
            const cvExtractionData: CVExtractionResponse = JSON.parse(
                fs.readFileSync(cvStorageKey, 'utf-8')
            );

            // Prepare job profile JSON
            const jobProfileJson = await this.aiScoringService.prepareJobProfileJson(jobProfileId);

            // Score the candidate
            const scoringResponse = await this.aiScoringService.scoreCandidate(
                cvExtractionData,
                jobProfileJson
            );

            // Update application with scores
            await this.applicationRepository.updateScores(applicationId, {
                knowledge_score: scoringResponse.section_scores.Knowledge.score * 100,
                skill_score: scoringResponse.section_scores.Skills.score * 100,
                value_score: scoringResponse.section_scores.Values.score * 100,
                experience_score: scoringResponse.section_scores.Experience.score * 100,
                certification_score: scoringResponse.section_scores.Certifications.score * 100,
                AI_report_link: cvStorageKey // Store the path to the extraction JSON
            });

            // Log successful scoring
            this.activityLogService.logCandidateAction(
                performedByUserId,
                candidateId,
                ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATED,
                `AI scoring completed for application ${applicationId}. Overall score: ${scoringResponse.overall_score}`
            );

            console.log(`AI Scoring completed for application ${applicationId}:`, {
                overall_score: scoringResponse.overall_score,
                knowledge: scoringResponse.section_scores.Knowledge.score * 100,
                skills: scoringResponse.section_scores.Skills.score * 100,
                values: scoringResponse.section_scores.Values.score * 100,
                experience: scoringResponse.section_scores.Experience.score * 100,
                certifications: scoringResponse.section_scores.Certifications.score * 100
            });

        } catch (error: any) {
            console.error('Error in performAIScoring:', error);
            throw error;
        }
    }
}