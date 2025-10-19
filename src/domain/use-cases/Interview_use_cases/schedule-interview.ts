import { InterviewRepository } from "../../interfaces/repositories/interview-repository";
import { ScheduleInterviewUseCase } from "../../interfaces/use-cases/interview/schedule-interview-use-case";
import { interview_details_scheduled } from "../../models/interview";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { InterviewEmailService } from "../../services/Email/interview-email-service";


export class ScheduleInterviewImpl implements ScheduleInterviewUseCase {
    interviewRepository: InterviewRepository;
    applicationRepository: ApplicationRepository;
    userRepository: UserRepository;
    candidateRepository: CandidateRepository;
    activityLogService: ActivityLogService;
    emailService: InterviewEmailService;

    constructor(
        interviewRepository: InterviewRepository, 
        applicationRepository: ApplicationRepository, 
        userRepository: UserRepository,
        candidateRepository: CandidateRepository,
        activityLogService: ActivityLogService, 
        emailService: InterviewEmailService
    ) {
        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.candidateRepository = candidateRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
    }

    async execute(interviewData: interview_details_scheduled): Promise<interview_details_scheduled> {
        // Basic validation
        if (!interviewData.candidate_id || !interviewData.interview_date || !interviewData.performedByUserId ) {
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the application exists
        const applicationExists = await this.applicationRepository.findById(interviewData.application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E25,
                `Application with ID ${interviewData.application_id} does not exist.`,
                true,
                ErrorTypes.DATA
            );
        }

        // Check the interview user existis
        if (interviewData.interview_user && interviewData.interview_user.length > 0) {
            for (const user of interviewData.interview_user) {
                // Check the id in the user repository
                const userExists = await this.userRepository.findById(user.interview_user_id);
                if (!userExists) {
                    throw new BadRequestError(
                        ErrorCodes.E26,
                        `Interview user with ID ${user.interview_user_id} does not exist.`,
                        true,
                        ErrorTypes.DATA
                    );
                }
            }
        }

        // Validate the interview date is in the future or today
        const currentDate = new Date();
        const interviewDate = new Date(interviewData.interview_date);
        if (interviewDate < currentDate) {
            throw new BadRequestError(
                ErrorCodes.E27,
                `Interview date must be today or in the future.`,
                true,
                ErrorTypes.DATA
            );
        }

        // Validate the performedByUserId exists
        const performingUser = await this.userRepository.findById(interviewData.performedByUserId);
        if (!performingUser) {
            throw new BadRequestError(
                ErrorCodes.E25,
                `Performing user with ID ${interviewData.performedByUserId} does not exist.`,
                true,
                ErrorTypes.DATA
            );
        }

        // Check whether is there any interviews with the status "Scheduled"/ "Rescheduled" or "Done" for this application_id
        const hasScheduledInterview = await this.interviewRepository.hasScheduledInterview(interviewData.application_id);
        if (hasScheduledInterview) {
            throw new BadRequestError(
                ErrorCodes.E27,
                `There is already a scheduled interview for application ID ${interviewData.application_id}.`,
                true,
                ErrorTypes.DATA
            );
        }

        // Schedule the interview
        const scheduledInterview = await this.interviewRepository.scheduleInterview(interviewData);
        // if success log the activity as success if not log the activity as failed and return data
        if (scheduledInterview) {
            // Log success
            await this.activityLogService.logInterviewAction(
                interviewData.performedByUserId!,
                scheduledInterview.interview_id,
                ACTIVITY_LOG_ACTIONS.SCHEDULE_INTERVIEW,
                `Scheduled interview for candidate ID: ${interviewData.candidate_id}`
            );

            // Get candidate email
            const candidate = await this.candidateRepository.findById(interviewData.candidate_id);
            
            if (candidate && candidate.email) {
                // Send Email notification to the candidate with status
                await this.emailService.sendInterviewScheduledEmail(
                    candidate.email, 
                    {
                        ...scheduledInterview,
                        interview_status: scheduledInterview.interview_status || 'Scheduled'
                    }
                );
            }

            return scheduledInterview;
        } else {
            // Log failure
            await this.activityLogService.logInterviewAction(
                interviewData.performedByUserId!,
                interviewData.interview_id,
                ACTIVITY_LOG_ACTIONS.SCHEDULE_INTERVIEW,
                `Failed to schedule interview for candidate ID: ${interviewData.candidate_id}`
            );
            return scheduledInterview;
        }
    }
}