import { AutoAssignSelectorsUseCase } from "../../interfaces/use-cases/vacancy/auto-assign-selector-use-case";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ApplicationDistributionService } from "../../../infrastructure/services/Application-distribution-service";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { NotificationService } from "../../services/Notification/notification-service";
import { AutoAssignSelectorsRequest, Vacancy } from "../../models/vacancy";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { UserRoundIcon } from "lucide-react";
import is from "zod/v4/locales/is.cjs";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";

export class AutoAssignSelectors implements AutoAssignSelectorsUseCase {
    vacancyRepository: VacancyRepository;
    userRepository: UserRepository;
    applicationDistributionService: ApplicationDistributionService;
    activityLogService: ActivityLogService;
    notificationsService: NotificationService;

    constructor(
        vacancyRepository: VacancyRepository,
        userRepository: UserRepository,
        applicationDistributionService: ApplicationDistributionService,
        activityLogService: ActivityLogService,
        notificationsService: NotificationService
    ){
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.applicationDistributionService = applicationDistributionService;
        this.activityLogService = activityLogService;
        this.notificationsService = notificationsService;   
    }

    async execute(vacancyData: AutoAssignSelectorsRequest): Promise<Vacancy> {
        // Basic validation
        if(!vacancyData.vacancy_id || !vacancyData.performedByUserId || !vacancyData.job_profile_id){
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

        // Use application distribution service to auto-assign selectors
        const selectorAssignments = await this.applicationDistributionService.distributeApplicationsToSelectors(
            vacancyData.vacancy_id,
            vacancyData.job_profile_id
        );

        // send notifications to the selectors about their assignments
        if(existingVacancy.selector_details && existingVacancy.selector_details.length > 0){
            for(const assignment of existingVacancy.selector_details){
                const notificationData = {
                    userId: assignment.id,
                    message: `You have been assigned to select new applications for vacancy ${existingVacancy.job_profile_title}.`,
                    isRead: false,
                }
                await this.notificationsService.createNotification(notificationData);
            }
        }

        // Log the activity logs
        await this.activityLogService.logVacancyAction(
            vacancyData.performedByUserId,
            vacancyData.vacancy_id,
            ACTIVITY_LOG_ACTIONS.ASSIGNED_SELECTORS,
            `Auto-assigned selectors to applications for vacancy ${existingVacancy.job_profile_title}.`
        )

        return existingVacancy;
    }
}