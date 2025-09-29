import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { DeleteJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/delete-JP-use-case";
import { JobProfile, ToggleJobProfileRequest } from "../../models/job-profile";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";

export class DeleteJobProfile implements DeleteJobProfileUseCase {
    jobProfileRepository: JobProfileDataSource;
    userRepository: UserRepository;
    featureRepository: FeatureRepository;
    activityLogService: ActivityLogService;

    constructor(jobProfileRepository: JobProfileDataSource, userRepository: UserRepository, featureRepository: FeatureRepository, activityLogService: ActivityLogService) {
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }

    async execute(jobProfileData: ToggleJobProfileRequest): Promise<JobProfile | null> {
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

        // check if the job profile status is Pending
        if (existingJobProfile.status !== 'Pending') {
            // throw a error if the job profile is not in pending status
            throw new BadRequestError(
                ErrorCodes.E14,
                `Job Profile with ID ${jobProfileData.job_profile_id} is not in Pending status`,
                true,
                ErrorTypes.DATA
            );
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

        // check performing user has delete job profile feature
        const userFeatures = await this.featureRepository.getFeaturesByUserId(performingUser.id);
        if(userFeatures.length === 0 || !userFeatures.find(feature => feature.feature_id === "JP006")){ // check if the user has the access to delete job profiles
            throw new BadRequestError(
                ErrorCodes.E7,
                ErrorMessages.E7,
                true,
                ErrorTypes.DATA
            );
        }

        // Log the delete action
        await this.activityLogService.logJobProfileAction(
            jobProfileData.performedByUserId,
            jobProfileData.job_profile_id,
            ACTIVITY_LOG_ACTIONS.JOB_PROFILE_DELETED,
            'Deleted Job Profile'
        );

        const updateData = {
            skills: 'Deleted',
            values: 'Deleted',
            knowledge: 'Deleted',
            experience: 'Deleted',
            certifications: 'Deleted',
            carder_amount: 0,
            reporting_job_id: 0,
            status: 'Deleted',
            rejection_reason: 'Deleted'
        };

        const deletedJobProfile = await this.jobProfileRepository.update(jobProfileData.job_profile_id, updateData);
        if(!deletedJobProfile){
            throw new Error('Failed to delete job profile');
        }
        return deletedJobProfile;
    }
}