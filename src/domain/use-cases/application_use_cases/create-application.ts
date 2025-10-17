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

export class CreateApplicationImpl implements CreateApplicationUseCase {
    applicationRepository: ApplicationRepository;
    jobProfileRepository: JobProfileDataSource;
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    candidateRepository: CandidateRepository;

    constructor(applicationRepository: ApplicationRepository, jobProfileRepository: JobProfileDataSource, userRepository: UserRepository, activityLogService: ActivityLogService, candidateRepository: CandidateRepository) {
        this.applicationRepository = applicationRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.candidateRepository = candidateRepository;
    }

    async execute(applicationData: CreateApplicationRequest, cvFiles: Express.Multer.File[]): Promise<ApplicationData> {
        // Basic validation
        if (!applicationData.name || !applicationData.email || !applicationData.phone_number ||!applicationData.job_profile_id || !applicationData.performedByUserId) {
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
                ErrorMessages.E23,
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

        // Get the vacancy details for the job profile
        const vacancyDetails = await this.jobProfileRepository.findVacancyDetails(applicationData.job_profile_id);
        if (!vacancyDetails) {
            throw new BadRequestError(
                ErrorCodes.E23,
                `No vacancies found for the job profile ID ${applicationData.job_profile_id}`,
                true,
                ErrorTypes.DATA
            );
        }

        applicationData.vacancy_id = vacancyDetails.vacancy_id;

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

        // Check the candidate email is exists for the given job profile
        const candidateExistsByEmail = await this.applicationRepository.findByCandidateEmail(applicationData.email, applicationData.job_profile_id);
        if (candidateExistsByEmail) {
            throw new BadRequestError(
                ErrorCodes.E2,
                `Candidate with email ${applicationData.email} already exists for the given job profile`,
                true,
                ErrorTypes.DATA
            );
        }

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

        // Create the application
        const candidateData = await this.candidateRepository.create(applicationData);
        
        
        // TODO: save the CVs in the cloud storage and get the URLs and set them in the application data
        const applicationRecord = await this.applicationRepository.create(candidateData, applicationData);
        if (!applicationRecord) {
            throw new BadRequestError(
                ErrorCodes.E14,
                "Failed to create application",
                true,
                ErrorTypes.DATA
            );
        }

        if (applicationRecord) {
            // Log success
            this.activityLogService.logCandidateAction(
                applicationData.performedByUserId, 
                candidateData.candidate_id,
                ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATED,
                `Successfully created application for candidate with email ${applicationData.email} for job profile ID ${applicationData.job_profile_id}`
            );
        } else {
            // Log failure
            this.activityLogService.logCandidateAction(
                applicationData.performedByUserId,
                candidateData.candidate_id,
                ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATION_FAILED,
                `Failed to create application for candidate with email ${applicationData.email} for job profile ID ${applicationData.job_profile_id}`
            );
        }

        // // add the other details with sample data
        // applicationRecord.name = candidateData.name;
        // applicationRecord.email = candidateData.email;
        // applicationRecord.phone_number = candidateData.phone_number;
        // applicationRecord.experience_score = 40.0;
        // applicationRecord.skills_score = 30.0;
        // applicationRecord.values_score = 50.0;
        // applicationRecord.knowledge_score = 40.0;
        // applicationRecord.certifications_score = 20.0;
        // applicationRecord.AI_report_link = "http://example.com/ai_report.pdf";
        // applicationRecord.CV_PDF_link = "http://example.com/cv.pdf";

        return applicationRecord;
    }
}