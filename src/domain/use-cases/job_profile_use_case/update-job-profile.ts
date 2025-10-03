import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { UpdateJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/update-JP-use-case";
import { JobProfile, UpdateActiveJobProfileRequest } from "../../models/job-profile";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorCodes} from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";

export class UpdateJobProfile implements UpdateJobProfileUseCase {
    jobProfileRepository: JobProfileDataSource;
    userRepository: UserRepository;
    activityLogService: ActivityLogService;

    constructor(
        jobProfileRepository: JobProfileDataSource,
        userRepository: UserRepository,
        activityLogService: ActivityLogService
    ) {
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    async execute(jobProfileData: UpdateActiveJobProfileRequest): Promise<JobProfile> {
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

        //  Check if the reporting job profile exists, if provided
        if(jobProfileData.reporting_job_id){
            const reportingJobProfile = await this.jobProfileRepository.findActiveJobProfiles(jobProfileData.reporting_job_id);
            if(!reportingJobProfile){
                throw new NotFoundError(
                    ErrorCodes.E8,
                    "Reporting job profile not found or not active",
                    true,
                    ErrorTypes.DATA
                );
            }
        }

        // validate the reporting_job_id exists if provided
        if(jobProfileData.reporting_job_id){
            const reportingJobProfile = await this.jobProfileRepository.findById(jobProfileData.reporting_job_id);
            if(!reportingJobProfile){
                throw new NotFoundError(
                    ErrorCodes.E11,
                    `Job Profile with ID ${jobProfileData.reporting_job_id} not found`,
                    true,
                    ErrorTypes.DATA
                );
            }
            // Prevent setting a job profile to report to itself
            if(jobProfileData.reporting_job_id === jobProfileData.job_profile_id){
                throw new BadRequestError(
                    ErrorCodes.E13,
                    "A Job Profile cannot report to itself",
                    true,
                    ErrorTypes.DATA
                );
            }
        }

        // check if carder amount is being updated, if yes, log the activity
        // check if reporting_job_id is being updated, if yes, log the activity
        if(jobProfileData.carder_amount != existingJobProfile.carder_amount || jobProfileData.reporting_job_id != existingJobProfile.reporting_job_id){
            await this.activityLogService.logJobProfileAction(
                jobProfileData.performedByUserId,
                jobProfileData.job_profile_id,
                ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED,
                `Updated fields: ${jobProfileData.carder_amount !== undefined ? 'Carder Amount ' : ''}${jobProfileData.reporting_job_id !== undefined ? 'Reporting Job ID' : ''}`
            );
        }

        // Only allow active job profiles to be updated
        if(existingJobProfile.status !== process.env.ACTIVE_STATUS){
            throw new BadRequestError(
                ErrorCodes.E13,
                "Only active job profiles can be updated",
                true,
                ErrorTypes.DATA
            );
        }

        // exclude performedByUserId from the update data
        const { performedByUserId, job_profile_id, ...updateData } = jobProfileData;
        const updatedJobProfile = await this.jobProfileRepository.update(jobProfileData.job_profile_id, updateData) as JobProfile;

        return updatedJobProfile;
    }
}