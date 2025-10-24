import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { InterviewRepository } from "../../interfaces/repositories/interview-repository";
import { ToggleInterviewStatusUseCase } from "../../interfaces/use-cases/interview/toggle-interview-status-use-case";
import { interview_details_scheduled, ToggleStatusData } from "../../models/interview";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";

export class ToggleInterviewStatusImpl implements ToggleInterviewStatusUseCase {
    interviewRepository: InterviewRepository;
    activityLogService: ActivityLogService;

    constructor(interviewRepository: InterviewRepository, activityLogService: ActivityLogService) {
        this.interviewRepository = interviewRepository;
        this.activityLogService = activityLogService;
    }


    async execute(toggleStatusData: ToggleStatusData): Promise<interview_details_scheduled> {
        // Basic validation
        if (!toggleStatusData.interview_Id || !toggleStatusData.status || !toggleStatusData.performedByUserId) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Interview ID, status, and performedByUserId are required.",
                true,
                ErrorTypes.DATA
            );
        }
        
        // Check if the interview exists
        const interviewExists = await this.interviewRepository.findById(toggleStatusData.interview_Id);
        if (!interviewExists) {
            throw new BadRequestError(
                ErrorCodes.E14,
                "Interview not found.",
                true,
                ErrorTypes.DATA
            );
        }

        // Check whether the existing interview status is Schedule or Rescheduled
        if (interviewExists.interview_status !== "Scheduled" && interviewExists.interview_status !== "Rescheduled") {
            throw new BadRequestError(
                ErrorCodes.E26,
                "Interview status must be either 'Scheduled' or 'Rescheduled'.",
                true,
                ErrorTypes.DATA
            );
        }

        // Update the interview status
        const interviewDetails = await this.interviewRepository.updateStatus(toggleStatusData);

        if (interviewDetails) {
            // Log activity 
            await this.activityLogService.logInterviewAction(
                toggleStatusData.performedByUserId!,
                toggleStatusData.interview_Id,
                ACTIVITY_LOG_ACTIONS.TOGGLE_INTERVIEW_STATUS,
                `Interview ID: ${toggleStatusData.interview_Id}`
            );
            return interviewDetails;
        } else {

            // log error if update fails
            await this.activityLogService.logInterviewAction(
                toggleStatusData.performedByUserId!,
                toggleStatusData.interview_Id,
                ACTIVITY_LOG_ACTIONS.TOGGLE_INTERVIEW_STATUS,
                `Failed to update status for Interview ID: ${toggleStatusData.interview_Id}`
            );

            // throw error if update fails
            throw new BadRequestError(
                ErrorCodes.E15,
                "Failed to update interview status.",
                true,
                ErrorTypes.DATA
            );
        }
    }
}
