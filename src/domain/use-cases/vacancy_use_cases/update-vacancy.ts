import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { SelectorRepository } from "../../interfaces/repositories/selector-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";
import { UpdateVacancyUseCase } from "../../interfaces/use-cases/vacancy/update-vacancy-use-case";
import { Vacancy, UpdateVacancyRequest } from "../../models/vacancy";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { NotificationService } from "../../services/Notification/notification-service";

export class UpdateVacancy implements UpdateVacancyUseCase{
    vacancyRepository: VacancyRepository;
    userRepository: UserRepository;
    jobProfileRepository: JobProfileDataSource;
    activityLogService: ActivityLogService;
    selectorRepository: SelectorRepository;
    notificationsService: NotificationService;

    constructor(vacancyRepository: VacancyRepository, userRepository: UserRepository, jobProfileRepository: JobProfileDataSource, activityLogService: ActivityLogService, selectorRepository: SelectorRepository, notificationsService: NotificationService){
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.selectorRepository = selectorRepository;
        this.activityLogService = activityLogService;
        this.notificationsService = notificationsService;
    }

    async execute(vacancyData: UpdateVacancyRequest): Promise<Vacancy> {
        // Basic validation
        if(!vacancyData.job_profile_id || !vacancyData.performedByUserId){
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // needed to check the vacancy exists
        const vacancy = await this.vacancyRepository.getVacancyById(vacancyData.vacancy_id);
        if(!vacancy){
            throw new BadRequestError(
                ErrorCodes.E8,
                ("Vacancy with ID " + vacancyData.vacancy_id + " not found."), // Vacancy not found
                true,
                ErrorTypes.DATA
            );
        }
        


        // if start date and end date are provided, check the date validation,
        if(vacancyData.start_date && vacancyData.end_date){
            // check the date validation (cannot be past date, end date should be after start date)
            const currentDate = new Date();
            if(vacancyData.start_date < currentDate){
                throw new BadRequestError(
                    ErrorCodes.E20,
                    ErrorMessages.E20, // Date cannot be in the past
                    true,
                    ErrorTypes.DATA
                );
            }

            // if start date in future set status --> "Upcoming", if not "Active"
            if(vacancyData.start_date > currentDate){
                vacancyData.status = "Upcoming";
            } else {
                vacancyData.status = "Active";
            }

            if(vacancyData.end_date <= vacancyData.start_date){
                    throw new BadRequestError(
                        ErrorCodes.E21,
                        ErrorMessages.E21, // End date should be after start date
                        true,
                        ErrorTypes.DATA
                    );
                }
        }
            
        // check if cv_selectors and interview_process are provided, if not assign empty array
        if(!vacancyData.cv_selectors){
            vacancyData.cv_selectors = [];
        }
        if(!vacancyData.interview_process){
            vacancyData.interview_process = [];
        }

        // check the performedByUserId is in the user repository
        const user = await this.userRepository.findById(vacancyData.performedByUserId);
        if(!user){
            throw new BadRequestError(
                ErrorCodes.E22,
                ErrorMessages.E22, // User not found
                true,
                ErrorTypes.DATA
            );
        }

        // check the maximum vacancy count for the job profile
        const jobProfile = await this.jobProfileRepository.findById(vacancyData.job_profile_id);
        if(!jobProfile){
            throw new BadRequestError(
                ErrorCodes.E8,
                ("Job Profile " + ErrorMessages.E8), // Data not found
                true,
                ErrorTypes.DATA
            );
        }

        // maxVacancyCount = jobProfile.carder_amount - jobProfile.no_of_users; if not "please provide valid number of vacancy count"
        // const maxVacancyCount = (jobProfile.carder_amount || 0) - (jobProfile.no_of_users || 0);
        // if(vacancyData.count && vacancyData.count > maxVacancyCount){
        //     throw new BadRequestError(
        //         ErrorCodes.E13,
        //         ("The maximum vacancy count is " + maxVacancyCount + ". Please provide a valid number of vacancy count."), // Invalid Request Body
        //         true,
        //         ErrorTypes.DATA
        //     );
        // }

        // check if the added_selectors are valid users and not already assigned
        if(vacancyData.added_selectors && vacancyData.added_selectors.length > 0){
            const currentSelectors = await this.selectorRepository.findByVacancyId(vacancyData.vacancy_id);
            
            // Validate all selectors first
            for(const selectorId of vacancyData.added_selectors){
                const selector = await this.userRepository.findById(selectorId);
                if(!selector){
                    throw new BadRequestError(
                        ErrorCodes.E22,
                        ("User with ID " + selectorId + " not found."),
                        true,
                        ErrorTypes.DATA
                    );
                }
                
                // Check if selector is already assigned to this vacancy
                const isAlreadyAssigned = currentSelectors.find(s => s.userId === selectorId);
                if(isAlreadyAssigned){
                    throw new BadRequestError(
                        ErrorCodes.E23,
                        ("User with ID " + selectorId + " is already assigned as a selector for this vacancy."),
                        true,
                        ErrorTypes.DATA
                    );
                }
            }
        }

        // check if the removed_selectors are in the selectors of the vacancy
        if(vacancyData.removed_selectors && vacancyData.removed_selectors.length > 0){
            const currentSelectors = await this.selectorRepository.findByVacancyId(vacancyData.vacancy_id);
            console.log("Current Selectors: ", currentSelectors);
            
            // Validate all selectors first before removing
            for(const selectorId of vacancyData.removed_selectors){
                const isCurrentSelector = currentSelectors.find(s => s.userId === selectorId);
                if(!isCurrentSelector){
                    throw new BadRequestError(
                        ErrorCodes.E22,
                        ("User with ID " + selectorId + " is not a current selector."),
                        true,
                        ErrorTypes.DATA
                    );
                }
            }
            
            // After validation, remove all selectors at once
            const removed = await this.selectorRepository.removeSelectorsFromVacancy(
                vacancyData.vacancy_id, 
                vacancyData.removed_selectors
            );
            
            if(!removed){
                throw new BadRequestError(
                    ErrorCodes.E23,
                    ("Failed to remove selectors from vacancy."),
                    true,
                    ErrorTypes.DATA
                );
            }
        }

        try {
            const Vacancy = await this.vacancyRepository.updateVacancy(vacancyData);
            // log activity
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                Vacancy.vacancy_id,
                ACTIVITY_LOG_ACTIONS.UPDATE_VACANCY,
                `Updated vacancy for Job Profile ID: ${vacancyData.job_profile_id} with count: ${vacancyData.count}`
            );

            // notify HR role about the vacancy update
            await this.notificationsService.createNotificationsForRole(2, `Vacancy for Job Profile: ${jobProfile.job_profile_title} has been updated.`);
            // notify department heads about the vacancy update
            await this.notificationsService.createNotificationsForRoleAndJobProfile(3, vacancyData.job_profile_id, `Vacancy for Job Profile: ${jobProfile.job_profile_title } has been updated.`);
            // notify selectors about the vacancy update
            const selectorsToNotify = vacancyData.added_selectors || [];
            for(const selectorId of selectorsToNotify){
                const notificationData = {
                    userId: selectorId,
                    message: `You have been assigned as a selector for the updated vacancy of Job Profile: ${jobProfile.job_profile_title}.`,
                    isRead: false,
                };
                await this.notificationsService.createNotification(notificationData);
            }
            return Vacancy;
        } catch (error) {
            // Log activity
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                0,
                ACTIVITY_LOG_ACTIONS.UPDATE_VACANCY,
                `Failed to update vacancy for Job Profile ID: ${vacancyData.job_profile_id}`
            );

            throw new BadRequestError(
                ErrorCodes.E4,
                ErrorMessages.E4,
                true,
                ErrorTypes.DATA
            );
        }
    }
}