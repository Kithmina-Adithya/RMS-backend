import { ActivityLogRepository } from "../../interfaces/repositories/activity-log-repository";
import { ActivityLog } from "../../models/activity-log";
import { ActivityLogAction } from "../../constants/activity-log-actions";
import { ActivityLogEntity } from "../../../infrastructure/entities/activity-log-entity";

export class ActivityLogService {
    private activityLogRepository: ActivityLogRepository;

    constructor(activityLogRepository: ActivityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    // Log general user activities
    async logActivity(userId: number, action: ActivityLogAction, details?: string): Promise<void> {
        try {
            const actionString = details ? `${action}: ${details}` : action;
            
            //  create entity properly without constructor
            const activityLog = new ActivityLogEntity();
            activityLog.userId = userId;
            activityLog.action = actionString;
            console.log('Logging activity:', activityLog);

            await this.activityLogRepository.createActivityLog(activityLog);
        } catch (error) {
            console.error('Failed to log activity:', error);
            // Don't throw error to avoid breaking the main flow
        }
    }

    // Log user-specific actions
    async logUserAction(performedByUserId: number, targetUserId: number, action: ActivityLogAction): Promise<void> {
        const details = `for user ID: ${targetUserId}`;
        await this.logActivity(performedByUserId, action, details);
    }

    // Log job profile-specific actions
    async logJobProfileAction(performedByUserId: number, jobProfileId: number, action: ActivityLogAction, details: string): Promise<void> {
        await this.logActivity(performedByUserId, action, `for Job Profile ID: ${jobProfileId} ${details}`);
    }

    // Log vacancy-specific actions
    async logVacancyAction(performedByUserId: number, vacancyId: number, action: ActivityLogAction, details: string): Promise<void> {
        await this.logActivity(performedByUserId, action, `for Vacancy ID: ${vacancyId} ${details}`);
    }

    // Log Candidate specific actions
    async logCandidateAction(performedByUserId: number, candidateId: number, action: ActivityLogAction, details: string): Promise<void> {
        await this.logActivity(performedByUserId, action, `for Candidate ID: ${candidateId} ${details}`);
    }

    // Log interview specific actions
    async logInterviewAction(performedByUserId: number, interviewId: number, action: ActivityLogAction, details: string): Promise<void> {
        await this.logActivity(performedByUserId, action, `for Interview ID: ${interviewId} ${details}`);
    }

    // Log feedback specific actions
    async logFeedbackAction(performedByUserId: number, feedbackId: number, action: ActivityLogAction, details: string): Promise<void> {
        await this.logActivity(performedByUserId, action, `for Feedback ID: ${feedbackId} ${details}`);
    }

    // Log application specific actions
    async logApplicationAction(performedByUserId: number, applicationId: number, action: ActivityLogAction, details: string): Promise<void> {
        await this.logActivity(performedByUserId, action, `for Application ID: ${applicationId} ${details}`);
    }
}