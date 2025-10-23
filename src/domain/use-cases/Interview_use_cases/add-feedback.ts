import { InterviewFeedback } from "../../models/feedback";
import { AddFeedbackToInterviewUseCase } from "../../interfaces/use-cases/feedback/add-feedback-use-case";
import { InterviewRepository } from "../../interfaces/repositories/interview-repository";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";


export class AddFeedbackToInterview implements AddFeedbackToInterviewUseCase {
    interviewRepository: InterviewRepository;
    activityLogService: ActivityLogService;

    constructor(interviewRepository: InterviewRepository, activityLogService: ActivityLogService) {
        this.interviewRepository = interviewRepository;
        this.activityLogService = activityLogService;
    }
    
    async execute(feedbackData: InterviewFeedback): Promise<InterviewFeedback> {
        // Validate basic details
        if(!feedbackData.interview_id || !feedbackData.application_id || !feedbackData.user_id) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Interview ID, Application ID, and User ID are required to add feedback",
                true,
                ErrorTypes.DATA
            );
        }

        // Check if there are interviews that status is 'Done'
        const interviewDetails = await this.interviewRepository.findById(feedbackData.interview_id);
        if (!interviewDetails || interviewDetails.interview_status !== 'Done') {
            throw new BadRequestError(
                ErrorCodes.E14,
                "Feedback cannot be added to this interview", // interview is not found or not done
                true,
                ErrorTypes.DATA
            );
        }

        // Check the given user is the interviewer of this interview
        const isInterviewer = interviewDetails.interview_user?.some(user => user.interview_user_id === feedbackData.user_id);
        if (!isInterviewer) {
            throw new BadRequestError(
                ErrorCodes.E15,
                "User is not authorized to add feedback to this interview",
                true,
                ErrorTypes.DATA
            );
        }

        // Add the feedback
        const newFeedback = await this.interviewRepository.addFeedback(feedbackData);

        if(newFeedback) {
            // Set the activity log
            await this.activityLogService.logFeedbackAction(
                feedbackData.user_id,
                newFeedback.feedback_id || 0,
                ACTIVITY_LOG_ACTIONS.FEEDBACK_ADDED,
                "Feedback added to interview"
            );
            return newFeedback;
        } else {
            await this.activityLogService.logFeedbackAction(
                feedbackData.user_id,
                0,
                ACTIVITY_LOG_ACTIONS.FEEDBACK_ADDING_ERROR,
                "Failed to add feedback to interview"
            );
            throw new BadRequestError(
                ErrorCodes.E16,
                "Failed to add feedback to the interview",
                true,
                ErrorTypes.DATA
            );
        }
    }
}