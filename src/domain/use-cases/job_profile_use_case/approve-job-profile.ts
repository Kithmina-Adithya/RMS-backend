import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ApproveJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/approve-JP-use-case";
import { ApproveJobProfileRequest, JobProfile } from "../../models/job-profile";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";

export class ApproveJobProfile implements ApproveJobProfileUseCase {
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

    async execute(jobProfileData: ApproveJobProfileRequest): Promise<JobProfile | null> {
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
            // throw a error if the job profile is not in pending status
            throw new BadRequestError(
                ErrorCodes.E14,
                "Only job profiles with 'Pending' status can be approved",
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

        // check performing user has approve job profile feature
        const userFeatures = await this.featureRepository.getFeaturesByUserId(performingUser.id);
        if(userFeatures.length === 0 || !userFeatures.find(feature => feature.feature_id === "JP008")){ // check if the user has the access to approve job profiles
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
            ACTIVITY_LOG_ACTIONS.JOB_PROFILE_APPROVED,
            'Approved Job Profile'
        );

        const updateData = {
            status: 'Active'
        };

        // Update the job profile
        const updatedJobProfile = await this.jobProfileRepository.update(jobProfileData.job_profile_id, updateData);
        return updatedJobProfile;
    }
}