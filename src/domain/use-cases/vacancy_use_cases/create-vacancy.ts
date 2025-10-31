import { VacancyRepositoryImpl } from "../../../data/data-sources/postgresql/vacancy-data-source";
import { BadRequestError } from "../../../utils/Errors";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";
import { CreateVacancyUseCase } from "../../interfaces/use-cases/vacancy/create-vacancy-use-case";
import { CreateVacancyRequest, Vacancy } from "../../models/vacancy";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { Selector } from "../../models/selector";
import { SelectorRepository } from "../../interfaces/repositories/selector-repository";
import { ApplicationDistributionService } from "../../../infrastructure/services/Application-distribution-service";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { NotificationService } from "../../services/Notification/notification-service";

export class CreateVacancy implements CreateVacancyUseCase {
    vacancyRepository: VacancyRepository;
    userRepository: UserRepository;
    jobProfileRepository: JobProfileDataSource;
    activityLogService: ActivityLogService;
    selectorRepository: SelectorRepository;
    applicationDistributionService: ApplicationDistributionService;
    applicationRepository: ApplicationRepository;
    notificationService: NotificationService;

    constructor(vacancyRepository: VacancyRepository, userRepository: UserRepository, jobProfileRepository: JobProfileDataSource, activityLogService: ActivityLogService, selectorRepository: SelectorRepository, applicationDistributionService: ApplicationDistributionService, applicationRepository: ApplicationRepository, notificationService: NotificationService) {
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.activityLogService = activityLogService;
        this.selectorRepository = selectorRepository;
        this.applicationDistributionService = applicationDistributionService;
        this.applicationRepository = applicationRepository;
        this.notificationService = notificationService;
    }

    async execute(vacancyData: CreateVacancyRequest): Promise<Vacancy> {
        // Basic validation
        if(!vacancyData.job_profile_id || !vacancyData.count || !vacancyData.start_date || !vacancyData.end_date || !vacancyData.performedByUserId){
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // check the date validation (cannot be past date, end date should be after start date)
        const currentDate = new Date();
        // convert start_date and end_date to Date object
        vacancyData.start_date = new Date(vacancyData.start_date);
        vacancyData.end_date = new Date(vacancyData.end_date);
        console.log("Current Date:", currentDate);
        console.log("Start Date:", vacancyData.start_date);
        
        if(vacancyData.start_date.getDate < currentDate.getDate){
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
        // if(vacancyData.count > maxVacancyCount){
        //     throw new BadRequestError(
        //         ErrorCodes.E13,
        //         ("The maximum vacancy count is " + maxVacancyCount + ". Please provide a valid number of vacancy count."), // Invalid Request Body
        //         true,
        //         ErrorTypes.DATA
        //     );
        // }

        // Check if the cv selectors are valid users
        for(const selectorId of vacancyData.cv_selectors){
            const selector = await this.userRepository.findById(selectorId);
            if(!selector){
                throw new BadRequestError(
                    ErrorCodes.E22,
                    "The CV selector with ID " + selectorId + " is not a valid user.",
                    true,
                    ErrorTypes.DATA
                );
            }
        }

        // create vacancy in the database
        try{
            const newVacancy = await this.vacancyRepository.createVacancy(vacancyData);

            // // Create selector entries for each CV selector
            // for(const selectorId of vacancyData.cv_selectors){
            //     await this.selectorRepository.create(selectorId, newVacancy.vacancy_id);
            // }

            // Distribute existing pending applications to selectors
            if(vacancyData.cv_selectors.length > 0){
                try {
                    const distributedCount = await this.applicationDistributionService.distributeApplicationsToSelectors(
                        newVacancy.vacancy_id,
                        vacancyData.job_profile_id
                    );

                    // Log distribution if applications were distributed
                    if(distributedCount > 0){
                        await this.activityLogService.logVacancyAction(
                            vacancyData.performedByUserId,
                            newVacancy.vacancy_id,
                            ACTIVITY_LOG_ACTIONS.DISTRIBUTE_APPLICATIONS,
                            `Distributed ${distributedCount} applications among ${vacancyData.cv_selectors.length} selectors`
                        );
                    }
                } catch(distError) {
                    // Log the distribution error but don't fail the vacancy creation
                    console.error("Failed to distribute applications:", distError);
                    await this.activityLogService.logVacancyAction(
                        vacancyData.performedByUserId,
                        newVacancy.vacancy_id,
                        ACTIVITY_LOG_ACTIONS.DISTRIBUTE_APPLICATIONS,
                        `Failed to distribute applications: ${distError}`
                    );
                }
            }

            // Update the application table with new vacancy id
            await this.applicationRepository.updateByJobProfileId(
                vacancyData.job_profile_id,
                newVacancy.vacancy_id
            );

            // log activity
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                newVacancy.vacancy_id,
                ACTIVITY_LOG_ACTIONS.CREATE_VACANCY,
                `Created vacancy for Job Profile ID: ${vacancyData.job_profile_id} with count: ${vacancyData.count}`
            );

            await this.notificationService.createNotificationsForRole(2, "A new vacancy has been created for the job profile: " + jobProfile.job_profile_title); // notify HR role
            await this.notificationService.createNotificationsForRoleAndJobProfile(3, vacancyData.job_profile_id, "A new vacancy has been created for the job profile: " + jobProfile.job_profile_title); // notify department heads
            // notify selectors
            for(const selectorId of vacancyData.cv_selectors){
                const notificationData = {
                    userId: selectorId,
                    message: "You have been assigned as a CV selector for a new vacancy in the job profile: " + jobProfile.job_profile_title,
                    isRead: false,
                };
                await this.notificationService.createNotification(notificationData);
            }
            return newVacancy;
        } catch(error){
            // Log activity
            await this.activityLogService.logVacancyAction(
                vacancyData.performedByUserId,
                0,
                ACTIVITY_LOG_ACTIONS.CREATE_VACANCY,
                `Failed to create vacancy for Job Profile ID: ${vacancyData.job_profile_id}`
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