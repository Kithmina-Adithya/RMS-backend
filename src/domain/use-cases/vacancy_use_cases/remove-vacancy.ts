import { RemoveVacancyUseCase } from "../../interfaces/use-cases/vacancy/remove-vacancy-use-case";
import { Vacancy, RemoveVacancyRequest } from "../../models/vacancy";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { InterviewRepositoryImpl } from "../../../data/data-sources/postgresql/interview-data-source";
import { InterviewEmailService } from "../../services/Email/interview-email-service";
import { NotificationService } from "../../services/Notification/notification-service";

export class RemoveVacancy implements RemoveVacancyUseCase{
    vacancyRepository: VacancyRepository;
    userRepository: UserRepository;
    interviewRepository: InterviewRepositoryImpl;
    emailService: InterviewEmailService;
    activityLogService: ActivityLogService;
    notificationService: NotificationService;

    constructor(vacancyRepository: VacancyRepository, userRepository: UserRepository, interviewRepository: InterviewRepositoryImpl, emailService: InterviewEmailService, activityLogService: ActivityLogService, notificationService: NotificationService){
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.interviewRepository = interviewRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
        this.notificationService = notificationService;
    }

    async execute(vacancyData: RemoveVacancyRequest): Promise<Vacancy> {
        // Basic validation
        if(!vacancyData.vacancy_id || !vacancyData.performedByUserId){
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // check if vacancy exists
        const existingVacancy = await this.vacancyRepository.getVacancyById(vacancyData.vacancy_id);
        if(!existingVacancy){
            throw new BadRequestError(
                ErrorCodes.E8,
                ErrorMessages.E8, // Data not found
                true,
                ErrorTypes.DATA
            );
        }

        // check if user exists
        const performingUser = await this.userRepository.findById(vacancyData.performedByUserId);
        if(!performingUser){
            throw new BadRequestError(
                ErrorCodes.E11,
                ErrorMessages.E11, // User not found
                true,
                ErrorTypes.DATA
            );
        }

        const interviewProcesses = await this.vacancyRepository.getInterviewProcessById(vacancyData.vacancy_id);
        console.log("Associated Interview Processes:", interviewProcesses);

        // Get all scheduled interviews for these interview processes
        if (interviewProcesses && interviewProcesses.length > 0) {
            const processIds = interviewProcesses.map(ip => ip.interview_process_id);
            
            // Get scheduled interviews
            const scheduledInterviews = await this.interviewRepository.getScheduledInterviewsByProcessIds(processIds);
            console.log(`Found ${scheduledInterviews.length} scheduled interviews to cancel`);

            if (scheduledInterviews.length > 0) {
                const interviewIds = scheduledInterviews.map(i => i.interview_id);

                // Get cancellation info for emails
                const cancellationInfos = await this.interviewRepository.getBulkInterviewCancellationInfo(interviewIds);
                console.log(`Retrieved cancellation info for ${cancellationInfos.length} interviews`);

                // Cancel the interviews (update status to "Canceled")
                await this.interviewRepository.cancelInterviews(interviewIds);
                console.log("Interviews canceled successfully");

                // Send cancellation emails
                try {
                    const emailResults = await this.emailService.sendBulkInterviewCancellationEmails(cancellationInfos);
                    console.log(`Email results - Success: ${emailResults.success}, Failed: ${emailResults.failed}`);
                    
                    // Log email results
                    if (emailResults.success > 0) {
                        await this.activityLogService.logVacancyAction(
                            vacancyData.performedByUserId,
                            vacancyData.vacancy_id,
                            ACTIVITY_LOG_ACTIONS.DELETE_VACANCY,
                            `Sent ${emailResults.success} cancellation emails successfully for Vacancy ID ${vacancyData.vacancy_id}`
                        );
                    }

                    if (emailResults.failed > 0) {
                        await this.activityLogService.logVacancyAction(
                            vacancyData.performedByUserId,
                            vacancyData.vacancy_id,
                            ACTIVITY_LOG_ACTIONS.DATABASE_ERROR,
                            `Failed to send ${emailResults.failed} cancellation emails for Vacancy ID ${vacancyData.vacancy_id}`
                        );
                    }
                } catch (emailError) {
                    console.error("Error sending cancellation emails:", emailError);
                    // Log the error but don't fail the entire operation
                    await this.activityLogService.logVacancyAction(
                        vacancyData.performedByUserId,
                        vacancyData.vacancy_id,
                        ACTIVITY_LOG_ACTIONS.DATABASE_ERROR,
                        `Failed to send cancellation emails for Vacancy ID ${vacancyData.vacancy_id}: ${emailError}`
                    );
                }

                // Log the interview cancellations
                await this.activityLogService.logVacancyAction(
                    vacancyData.performedByUserId,
                    vacancyData.vacancy_id,
                    ACTIVITY_LOG_ACTIONS.DELETE_VACANCY,
                    `Canceled ${interviewIds.length} scheduled interviews for Vacancy ID ${vacancyData.vacancy_id}`
                );
            }
        }

        // set the status to "Inactive"
        vacancyData.status = "Inactive";

        // save in the database
        const removedVacancy = await this.vacancyRepository.updateVacancy(vacancyData);

        // if true, log the activity
        if (removedVacancy) {
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                vacancyData.vacancy_id,
                ACTIVITY_LOG_ACTIONS.DELETE_VACANCY,
                `Vacancy ID ${vacancyData.vacancy_id} marked as Inactive`
            );

            await this.notificationService.createNotificationsForRole(2, `Vacancy "${existingVacancy.job_profile_title}" has been removed.`);
            // notify department head
            await this.notificationService.createNotificationsForRoleAndJobProfile(3, existingVacancy.job_profile_id, `Vacancy "${existingVacancy.job_profile_title}" has been removed.`);

            return removedVacancy;
        } else {
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                vacancyData.vacancy_id,
                ACTIVITY_LOG_ACTIONS.DATABASE_ERROR,
                `Failed to mark Vacancy ID ${vacancyData.vacancy_id} as Inactive`
            );
            throw new BadRequestError(
                ErrorCodes.E4,
                ErrorMessages.E4, // Database Error
                true,
                ErrorTypes.DATA
            );
        }
    }
}