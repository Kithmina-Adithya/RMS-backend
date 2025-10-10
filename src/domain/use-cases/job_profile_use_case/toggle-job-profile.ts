import { JobProfile, ToggleJobProfileRequest } from "../../models/job-profile";
import { ToggleJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/toggle-JP-use-case";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { Vacancy } from "../../models/vacancy";
import { VacancyRepository } from "../../interfaces/repositories/vacancy-repository";

export class ToggleJobProfile implements ToggleJobProfileUseCase {
    jobProfileRepository: JobProfileDataSource;
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    vacancyRepository: VacancyRepository;

    constructor(
        jobProfileRepository: JobProfileDataSource,
        userRepository: UserRepository,
        activityLogService: ActivityLogService,
        vacancyRepository: VacancyRepository
    ) {
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.vacancyRepository = vacancyRepository;
    }

    // needed to add the vacancy validation for this
    async execute(jobProfileData: ToggleJobProfileRequest, status: string): Promise<JobProfile> {
        // check if there are any active vacancies for this job profile

        // basic validation
        if(!jobProfileData.job_profile_id || !jobProfileData.performedByUserId){
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // Validate ID format
        if (jobProfileData.job_profile_id <= 0 || !Number.isInteger(jobProfileData.job_profile_id)) {
            throw new BadRequestError(
                ErrorCodes.E12,
                ErrorMessages.E12,
                true,
                ErrorTypes.DATA
            );
        }

        // Check if job profile exists
        const existingJobProfile = await this.jobProfileRepository.findById(jobProfileData.job_profile_id);
        if (!existingJobProfile) {
            throw new NotFoundError(
                ErrorCodes.E11,
                `Job Profile with ID ${jobProfileData.job_profile_id} not found`,
                true,
                ErrorTypes.DATA
            );
        }

        // check for any active vacancies linked to this job profile before inactivating
        if(status === 'inactivate'){
            const activeVacancies: Vacancy[] = await this.vacancyRepository.findActiveVacanciesByJobProfileId(jobProfileData.job_profile_id);
            if(activeVacancies.length > 0){
                throw new BadRequestError(  
                    ErrorCodes.E25,
                    `Cannot inactivate job profile with ID ${jobProfileData.job_profile_id} as there are active vacancies linked to it.`,
                    true,   
                    ErrorTypes.DATA
                );
            }
        }

        // validate performedByUserId exists
        const performingUser = await this.userRepository.findById(jobProfileData.performedByUserId);
        if(!performingUser){
            throw new NotFoundError(
                ErrorCodes.E11,
                `User with ID ${jobProfileData.performedByUserId} not found`,
                true,
                ErrorTypes.DATA
            );
        }

        // proceed to toggle the active status
        const toggledJobProfile = await this.jobProfileRepository.toggleJobProfileStatus(jobProfileData.job_profile_id, status);
        if(!toggledJobProfile){
            throw new Error('Failed to toggle job profile status');
        }

        await this.activityLogService.logJobProfileAction(
            jobProfileData.performedByUserId, 
            jobProfileData.job_profile_id, 
            ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED,
            `Job profile ${existingJobProfile.job_profile_title} ${status === 'activate' ? 'activated' : 'Inactivated'}`);
        return toggledJobProfile;
    }
}