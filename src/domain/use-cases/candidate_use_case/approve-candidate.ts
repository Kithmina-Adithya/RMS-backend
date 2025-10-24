import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { ShortlistCandidateUseCase } from "../../interfaces/use-cases/candidate/shortlist-candidate-use-case";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ApproveCandidateDetails } from "../../models/candidate";
import { ApproveCandidateUseCase } from "../../interfaces/use-cases/candidate/approve-candidate-use-case";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";

export class ApproveCandidate implements ApproveCandidateUseCase {
    candidateRepository: CandidateRepository;
    applicationRepository: ApplicationRepository;
    userRepository: UserRepository;
    activityLogService: ActivityLogService;

    constructor(candidateRepository: CandidateRepository, applicationRepository: ApplicationRepository, userRepository: UserRepository, activityLogService: ActivityLogService) {
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    async execute(ApproveData: ApproveCandidateDetails): Promise<boolean> {
        // Basic validation
        if (!ApproveData.application_id || !ApproveData.userId || !ApproveData.Status) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Application ID, User ID and Status are required",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the application exists
        const applicationExists = await this.applicationRepository.findById(ApproveData.application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Application does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the application is in the status = 'Interview_Done'
        if (applicationExists.application_status !== 'Interview_done') {
            throw new BadRequestError(
                ErrorCodes.E15,
                "Application is not in 'Interview_Done' status",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the user is department head or HR
        const userDetails = await this.userRepository.findById(ApproveData.userId);
        if (userDetails?.role_id !== (Number(process.env.DEPARTMENT_HEAD_ID)) && userDetails?.role_id !== (Number(process.env.HR_USER_ID))) {
            throw new BadRequestError(
                ErrorCodes.E14,
                "User is not authorized to approve candidates",
                true,
                ErrorTypes.SYSTEM
            );
        }

        if (userDetails?.role_id === (Number(process.env.DEPARTMENT_HEAD_ID))) {
            // Department head approval logic
            const result = await this.applicationRepository.updateDepartmentHeadApprovalStatus(ApproveData);
            if(result && ApproveData.Status === process.env.APPROVED_STATUS) {
                // Log the action
                await this.activityLogService.logApplicationAction(
                    ApproveData.userId,
                    ApproveData.application_id,
                    ACTIVITY_LOG_ACTIONS.APPROVED_APPLICATION,
                    `Department Head approved candidate with Application ID: ${ApproveData.application_id}`
                );
            } else if(result && ApproveData.Status === process.env.NOT_APPROVED_STATUS) {
                // Log the action
                await this.activityLogService.logApplicationAction(
                    ApproveData.userId,
                    ApproveData.application_id,
                    ACTIVITY_LOG_ACTIONS.REJECTED_APPLICATION,
                    `Department Head rejected candidate with Application ID: ${ApproveData.application_id}`
                );
            }
            return result;
        } else if (userDetails?.role_id === Number(process.env.HR_USER_ID)) {
            // HR approval logic
            const result = await this.applicationRepository.updateHrApprovalStatus(ApproveData);
            if (result && ApproveData.Status === process.env.APPROVED_STATUS) {
                // Log the action
                await this.activityLogService.logApplicationAction(
                    ApproveData.userId,
                    ApproveData.application_id,
                    ACTIVITY_LOG_ACTIONS.APPROVED_APPLICATION,
                    `HR approved candidate with Application ID: ${ApproveData.application_id}`
                );
            } else if (result && ApproveData.Status === process.env.NOT_APPROVED_STATUS) {
                // Log the action
                await this.activityLogService.logApplicationAction(
                    ApproveData.userId,
                    ApproveData.application_id,
                    ACTIVITY_LOG_ACTIONS.REJECTED_APPLICATION,
                    `HR rejected candidate with Application ID: ${ApproveData.application_id}`
                );
            }
            return result;
        }
        return false;
    }
}