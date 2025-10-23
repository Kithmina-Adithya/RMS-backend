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

        // Validate interview_id is provided
        if (!interviewData.interview_id) {
            throw new BadRequestError(
                ErrorCodes.E25,
                'Interview ID is required for scheduling.',
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the interview exists and is in valid status (Pending or Scheduled)
        const existingInterview = await this.interviewRepository.findById(interviewData.interview_id);
        if (!existingInterview) {
            throw new BadRequestError(
                ErrorCodes.E25,
                `Interview with ID ${interviewData.interview_id} does not exist.`,
                true,
                ErrorTypes.DATA
            );
        }

        if (!['Pending', 'Scheduled', 'Rescheduled', 'Not_attended', 'Canceled'].includes(existingInterview.interview_status || '')) {
            throw new BadRequestError(
                ErrorCodes.E27,
                `Interview with ID ${interviewData.interview_id} is not in Pending/ Scheduled/ Rescheduled/ Not_attended/ Canceled status and cannot be updated.`,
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

        // Check the interview user exists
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
        currentDate.setHours(0, 0, 0, 0); // Reset time to start of day for fair comparison
        const interviewDate = new Date(interviewData.interview_date);
        interviewDate.setHours(0, 0, 0, 0);
        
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

        // Extract the incoming interview_process_id
        const incomingProcessId = interviewData.interview_process_details?.[0]?.interview_process_id ?? null;
        if (incomingProcessId === null) {
            throw new BadRequestError(
                ErrorCodes.E27,
                `Interview process ID is required.`,
                true,
                ErrorTypes.DATA
            );
        }

        // Check for conflicts with other interview processes
        // Get all scheduled/rescheduled interviews for this application
        const scheduledInterviews = await this.interviewRepository.findScheduledInterviewsByApplicationId(
            interviewData.application_id
        );

        console.log('Scheduled Interviews for Application:', scheduledInterviews);

        if (scheduledInterviews && scheduledInterviews.length > 0) {
            // Filter out the current interview being updated
            const otherScheduledInterviews = scheduledInterviews.filter(
                si => si.interview_id !== interviewData.interview_id
            );

            console.log('Other Scheduled Interviews:', otherScheduledInterviews);

            // Check if there are interviews from different interview processes that are Scheduled or Rescheduled
            // We only allow interviews from the same process to be scheduled/rescheduled
            // If another process has Scheduled/Rescheduled interviews, we block
            const conflictingInterviews = otherScheduledInterviews.filter(si => {
                const existingProcessId = si.interview_process_details?.[0]?.interview_process_id ?? null;
                const existingStatus = si.interview_status;
                
                // Only check interviews that are Scheduled or Rescheduled (not Done)
                const isActiveInterview = existingStatus === 'Scheduled' || existingStatus === 'Rescheduled';
                
                // Conflict exists if:
                // 1. The interview is active (Scheduled/Rescheduled)
                // 2. AND it belongs to a different process
                return isActiveInterview && 
                       existingProcessId !== null && 
                       existingProcessId !== incomingProcessId;
            });

            console.log('Conflicting Interviews from Other Processes:', conflictingInterviews);

            if (conflictingInterviews.length > 0) {
                const conflictingProcessIds = conflictingInterviews
                    .map(ci => ci.interview_process_details?.[0]?.interview_process_id)
                    .filter((id, index, self) => id !== null && self.indexOf(id) === index)
                    .join(', ');

                throw new BadRequestError(
                    ErrorCodes.E27,
                    `Cannot schedule interview. There is already an active interview for application ID ${interviewData.application_id} in a different interview process (Process ID(s): ${conflictingProcessIds}). Please wait until the current interview process is completed.`,
                    true,
                    ErrorTypes.DATA
                );
            }
        }

        // Schedule/Reschedule the interview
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