import is from "zod/v4/locales/is.cjs";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";
import { AssignApplicationsToSelectorsUseCase } from "../../interfaces/use-cases/vacancy/assign-selectors-use-case";
import { AssignSelectorRequest, Vacancy } from "../../models/vacancy";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { NotificationService } from "../../services/Notification/notification-service";

export class AssignApplicationsToSelectors implements AssignApplicationsToSelectorsUseCase{
    vacancyRepository: VacancyRepository;
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    notificationsService: NotificationService;  

    constructor(vacancyRepository: VacancyRepository, userRepository: UserRepository, activityLogService: ActivityLogService, notificationsService: NotificationService){
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.notificationsService = notificationsService;
    }
    
    async execute(vacancyData: AssignSelectorRequest): Promise<Vacancy> {
        // Basic validation
        if(!vacancyData.vacancy_id || !vacancyData.selector_assignments || !vacancyData.performedByUserId){
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // Validate selector_assignments array
        if (!Array.isArray(vacancyData.selector_assignments)) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "selector_assignments must be an array",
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

        // check the performedByUserId is in the user repository
        const user = await this.userRepository.findById(vacancyData.performedByUserId);
        if(!user){
            throw new BadRequestError(
                ErrorCodes.E22,
                "Performed by user not found",
                true,
                ErrorTypes.DATA
            );
        }

        // Get valid application IDs for this vacancy
        const validApplicationIds = await this.vacancyRepository.getApplicationIdsByJobProfileId(
            existingVacancy.job_profile_id
        );

        // Validate each selector assignment
        for (const assignment of vacancyData.selector_assignments) {
            // Validate selector exists
            const selector = await this.userRepository.findById(assignment.selector_id);
            if (!selector) {
                throw new BadRequestError(
                    ErrorCodes.E22,
                    `The CV selector with ID ${assignment.selector_id} is not a valid user.`,
                    true,
                    ErrorTypes.DATA
                );
            }

            // Validate application IDs
            if (!Array.isArray(assignment.application_ids)) {
                throw new BadRequestError(
                    ErrorCodes.E13,
                    `Application IDs for selector ${assignment.selector_id} must be an array`,
                    true,
                    ErrorTypes.DATA
                );
            }

            for (const applicationId of assignment.application_ids) {
                if (!validApplicationIds.includes(applicationId)) {
                    throw new BadRequestError(
                        ErrorCodes.E22,
                        `The application with ID ${applicationId} is not a valid application for this vacancy.`,
                        true,
                        ErrorTypes.DATA
                    );
                }
            }
        }

        // Assign selectors to applications in the database
        const updatedVacancy = await this.vacancyRepository.assignSelectorsToApplications(vacancyData);

        // if update successful, log and if not then log and throw error
        if(updatedVacancy){
            // log activity
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                vacancyData.vacancy_id,
                ACTIVITY_LOG_ACTIONS.ASSIGNED_SELECTORS,
                "Assigned selectors to applications"
            );

            // notify selectors about their assignments
            for (const assignment of vacancyData.selector_assignments) {
                const selector = await this.userRepository.findById(assignment.selector_id);
                if (selector) {
                    const notificationData = {
                        userId: selector.id,
                        message: `You have been assigned to review ${assignment.application_ids.length} new applications for vacancy ${existingVacancy.job_profile_title}.`,
                        isRead: false,
                    };
                    await this.notificationsService.createNotification(notificationData);
                }
            }
        } else {
            // log activity 
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                vacancyData.vacancy_id,
                ACTIVITY_LOG_ACTIONS.ASSIGNED_SELECTORS_FAILED,
                `Failed to assign selectors to applications: ${JSON.stringify(vacancyData.selector_assignments)}`
            )
            throw new BadRequestError(
                ErrorCodes.E23,
                "Failed to assign selectors to applications",
                true,
                ErrorTypes.DATA
            );
        } 
        return updatedVacancy;
    }
}