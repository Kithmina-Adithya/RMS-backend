import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { Candidate, RecruitCandidateDetails } from "../../models/candidate";
import { RecruitCandidateUseCase } from "../../interfaces/use-cases/candidate/recruit-candidate-use-case";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import e from "express";
import { CandidateEmailService } from "../../services/Email/candidate-email-service";

export class RecruitCandidate implements RecruitCandidateUseCase {
    candidateRepository: CandidateRepository;
    applicationRepository: ApplicationRepository;   
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    candidateEmailService: CandidateEmailService;

    constructor(candidateRepository: CandidateRepository, applicationRepository: ApplicationRepository, userRepository: UserRepository, activityLogService: ActivityLogService, candidateEmailService: CandidateEmailService) {
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;        
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.candidateEmailService = candidateEmailService;
    }

    async execute(data: RecruitCandidateDetails): Promise<Candidate> {
        // Basic validation
        if (!data.application_id || !data.performedByUserId || !data.joinDate) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Application ID, Performed By User ID and Join Date are required",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the application exists
        const applicationExists = await this.applicationRepository.findById(data.application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Application does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the application is in the status = 'Approved'
        if (applicationExists.application_status !== process.env.APPROVED_STATUS) {
            throw new BadRequestError(
                ErrorCodes.E15,
                "Application is not in 'Approved' status",
                true,
                ErrorTypes.DATA
            );
        }


        // join date should not be in the past
        const currentDate = new Date();
        if (data.joinDate < currentDate) {
            throw new BadRequestError(
                ErrorCodes.E14,
                "Join date cannot be in the past",
                true,
                ErrorTypes.DATA
            );
        }
    
        try {
            // Update candidate with join date
            const recruitedCandidate = await this.candidateRepository.update(data);
            
            if (!recruitedCandidate) {
                throw new BadRequestError(
                    ErrorCodes.E16,
                    "Failed to update candidate information",
                    true,
                    ErrorTypes.DATA
                );
            }

            // Update application status to "Recruited"
            const applicationUpdated = await this.applicationRepository.updateStatus(
                data.application_id, 
                process.env.RECRUITED_STATUS || "Recruited"
            );

            // update the vacancy count by -1
            await this.applicationRepository.updateVacancyCount(
                data.application_id,
                -1
            );

            if (!applicationUpdated) {
                throw new BadRequestError(
                    ErrorCodes.E17,
                    "Failed to update application status to Recruited",
                    true,
                    ErrorTypes.DATA
                );
            }

            // Get candidate email
            const candidate = await this.candidateRepository.findById(recruitedCandidate.candidate_id);
            
            if (!candidate || !candidate.email) {
                throw new BadRequestError(
                    ErrorCodes.E18,
                    "Candidate email not found",
                    true,
                    ErrorTypes.DATA
                );
            }
            // Send recruitment email
            const emailSent = await this.candidateEmailService.sendRecruitmentEmail(
                candidate.email,
                candidate.name,
                data.candidate_position || "Your Position",
                data.department_name || "Your Department",
                data.joinDate,
                data.salaryPackage || "As per discussion",
                data.email_subject,
                data.email_body
            );

            if (!emailSent) {
                // Log email failure but don't block the recruitment process
                await this.activityLogService.logCandidateAction(
                    data.performedByUserId,
                    recruitedCandidate.candidate_id,
                    ACTIVITY_LOG_ACTIONS.EMAIL_SEND_FAILED,
                    `Failed to send recruitment email to candidate with Application ID: ${data.application_id}`
                );
            }

            // Log the recruitment activity
            await this.activityLogService.logCandidateAction(
                data.performedByUserId,
                recruitedCandidate.candidate_id,
                ACTIVITY_LOG_ACTIONS.CANDIDATE_RECRUITED,
                `Recruited candidate with Application ID: ${data.application_id}. Join date: ${data.joinDate}`
            );

            return recruitedCandidate;

        } catch (error) {
            // Log failure to recruit
            await this.activityLogService.logCandidateAction(
                data.performedByUserId,
                0,  
                ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATION_FAILED,
                `Failed to recruit candidate with Application ID: ${data.application_id}. Error: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
            
            throw error;
        }
    }
}