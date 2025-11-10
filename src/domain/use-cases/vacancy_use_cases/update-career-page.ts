import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";
import { UpdateCareerPageVacancyUseCase } from "../../interfaces/use-cases/vacancy/update-career-page-use-case";
import { UpdateCareerPageDetails, Vacancy } from "../../models/vacancy";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { NotificationService } from "../../services/Notification/notification-service";

export class UpdateCareerPageVacancy implements UpdateCareerPageVacancyUseCase {
    vacancyRepository: VacancyRepository;
    activityLogService: ActivityLogService;
    notificationService: NotificationService;

    constructor(vacancyRepository: VacancyRepository, activityLogService: ActivityLogService, notificationService: NotificationService) {
        this.vacancyRepository = vacancyRepository;
        this.activityLogService = activityLogService;
        this.notificationService = notificationService;
    }

    async execute(details: UpdateCareerPageDetails): Promise<Vacancy> {
        // Basic validations
        if(!details.vacancy_id || !details.job_type || !details.description || !details.requirements) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Missing required fields to update career page details.",
                true,
                ErrorTypes.DATA
            );    
        }

        // Check the vacancy exists
        const existingVacancy = await this.vacancyRepository.getVacancyById(details.vacancy_id);
        if (!existingVacancy) {
            throw new BadRequestError(
                ErrorCodes.E14,
                `Vacancy does not exist.`,
                true,
                ErrorTypes.DATA
            );
        }

        // Update the career page details
        const updatedVacancy = await this.vacancyRepository.updateCareerPageDetails(details);
        if(updatedVacancy){
            // Log the activity
            await this.activityLogService.logVacancyAction(
                details.performedByUserId,
                details.vacancy_id,
                ACTIVITY_LOG_ACTIONS.UPDATE_VACANCY,
                `Updated career page details.`
            );

            // send notifications
            await this.notificationService.createNotificationsForRole(2, `${updatedVacancy.job_profile_title} updated with career page details.`);
            // notify department heads about the vacancy update
            await this.notificationService.createNotificationsForRoleAndJobProfile(3, updatedVacancy.job_profile_id, `${updatedVacancy.job_profile_title } has been updated with career page details.`);
        }
        return updatedVacancy;
    }
}