import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { RejectJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/reject-JP-profile-case";
import { JobProfile, ToggleJobProfileRequest } from "../../models/job-profile";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";

export class RejectJobProfile implements RejectJobProfileUseCase {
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
    
    async execute(jobProfileData: ToggleJobProfileRequest): Promise<JobProfile> {
        if (!jobProfileData.job_profile_id || !jobProfileData.performedByUserId) {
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
        } else if (existingJobProfile.status !== 'Pending') {
            // throw a error if the job profile is not in active status
            throw new BadRequestError(
                ErrorCodes.E14,
                "Only job profiles with 'Pending' status can be rejected",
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

        // check performing user has reject job profile feature
        const userFeatures = await this.featureRepository.getFeaturesByUserId(performingUser.id);
        if(userFeatures.length === 0 || !userFeatures.find(feature => feature.feature_id === "JP008")){ // check if the user has the access to reject job profiles
            throw new BadRequestError(
                ErrorCodes.E7,
                ErrorMessages.E7,
                true,
                ErrorTypes.DATA
            );
        }

        // Log the approval action
        await this.activityLogService.logJobProfileAction(
            jobProfileData.performedByUserId,
            jobProfileData.job_profile_id,
            ACTIVITY_LOG_ACTIONS.JOB_PROFILE_REJECTED,
            `Job Profile REJECTED ${jobProfileData.rejection_reason}`
        );

        const updateData = {
            status: 'Rejected'
        };

        // Update the job profile
        const updatedJobProfile = await this.jobProfileRepository.update(jobProfileData.job_profile_id, updateData);
        
        // Ensure we return a JobProfile, not null
        if (!updatedJobProfile) {
            throw new BadRequestError(
                ErrorCodes.E15, 
                'Failed to update job profile status',
                true,
                ErrorTypes.DATA
            );
        }
        
        return updatedJobProfile;
    }
}