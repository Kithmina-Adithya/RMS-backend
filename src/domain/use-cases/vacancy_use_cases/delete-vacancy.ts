import { RemoveVacancyRequest, Vacancy } from "../../models/vacancy"
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service"
import { InterviewEmailService } from "../../services/Email/interview-email-service"
import { DeleteUpcomingVacancyUseCase } from "../../interfaces/use-cases/vacancy/remove-vacancy-use-case";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { InterviewRepositoryImpl } from "../../../data/data-sources/postgresql/interview-data-source";
import { de } from "zod/v4/locales/index.cjs";
import { SelectorRepository } from "../../interfaces/repositories/selector-repository";
import { InterviewProcessRepositoryImpl } from "../../../data/data-sources/postgresql/interview-process-data-source";
import { NotificationService } from "../../services/Notification/notification-service";

export class DeleteUpcomingVacancy implements DeleteUpcomingVacancyUseCase{
    vacancyRepository: VacancyRepository
    userRepository: UserRepository
    interviewRepository: InterviewRepositoryImpl
    selectorRepository: SelectorRepository
    interviewProcessRepository: InterviewProcessRepositoryImpl
    emailService: InterviewEmailService
    activityLogService: ActivityLogService
    notificationService: NotificationService

    constructor(
        vacancyRepository: VacancyRepository,
        userRepository: UserRepository,
        interviewRepository: InterviewRepositoryImpl,
        selectorRepository: SelectorRepository,
        interviewProcessRepository: InterviewProcessRepositoryImpl,
        emailService: InterviewEmailService,
        activityLogService: ActivityLogService,
        notificationService: NotificationService
    ) {
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.interviewRepository = interviewRepository;
        this.selectorRepository = selectorRepository;
        this.interviewProcessRepository = interviewProcessRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
        this.notificationService = notificationService;
    }

    async execute(vacancyData: RemoveVacancyRequest): Promise<boolean> {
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

        // Only upcoming vacancies can be deleted
        const currentDate = new Date();
        if (existingVacancy.start_date < currentDate) {
            throw new BadRequestError(
                ErrorCodes.E14,
                ErrorMessages.E14, // Cannot delete past vacancies
                true,
                ErrorTypes.DATA
            );
        }

        // Get associated interview processes
        const interviewProcesses = await this.vacancyRepository.getInterviewProcessById(vacancyData.vacancy_id);
        console.log("Associated Interview Processes:", interviewProcesses);

        // Get all scheduled interviews for these interview processes
        if (interviewProcesses && interviewProcesses.length > 0) {
            const processIds = interviewProcesses.map(ip => ip.interview_process_id);
            
            // Get scheduled interviews
            const scheduledInterviews = await this.interviewRepository.getScheduledInterviewsByProcessIds(processIds);
            console.log(`Found ${scheduledInterviews.length} scheduled upcoming interviews to delete`);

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
                } finally {
                    // Delete all the interviews associated with these interview processes
                    await this.interviewRepository.deleteInterviewsByProcessIds(processIds);
                    console.log("Deleted associated interviews");

                    // Log the interview deletions
                    await this.activityLogService.logVacancyAction(
                        vacancyData.performedByUserId,
                        vacancyData.vacancy_id,
                        ACTIVITY_LOG_ACTIONS.DELETE_INTERVIEWS,
                        `Deleted interviews for Vacancy ID ${vacancyData.vacancy_id}`
                    );

                    // Delete all the interview processes associated with the vacancy
                    await this.interviewProcessRepository.deleteInterviewProcessesByVacancyId(vacancyData.vacancy_id);
                    console.log("Deleted associated interview processes");

                    // Log the interview cancellations
                    await this.activityLogService.logVacancyAction(
                        vacancyData.performedByUserId,
                        vacancyData.vacancy_id,
                        ACTIVITY_LOG_ACTIONS.DELETE_INTERVIEW_PROCESS,
                        `Deleted interview processes for Vacancy ID ${vacancyData.vacancy_id}`
                    );
                }
            }
        }

        // If there are associated selectors, delete them
        if (existingVacancy.cv_selectors && existingVacancy.cv_selectors.length > 0) {
            // Delete all the selectors associated with the vacancy
            await this.selectorRepository.deleteSelectorsByVacancyId(vacancyData.vacancy_id);
            console.log("Deleted associated selectors");
        }

        // Log actions
        await this.activityLogService.logVacancyAction(
            vacancyData.performedByUserId,
            vacancyData.vacancy_id,
            ACTIVITY_LOG_ACTIONS.DELETE_VACANCY,
            `User ID ${vacancyData.performedByUserId} initiated deletion of Vacancy ID ${vacancyData.vacancy_id}`
        );

        // notify HR and department head about deletion
        await this.notificationService.createNotificationsForRole(2, `Vacancy "${existingVacancy.job_profile_title}" has been removed.`);
        // notify department head
        await this.notificationService.createNotificationsForRoleAndJobProfile(3, existingVacancy.job_profile_id, `Vacancy "${existingVacancy.job_profile_title}" has been removed.`);

        // Proceed with deletion
        return await this.vacancyRepository.deleteVacancy(vacancyData.vacancy_id);
    }
}