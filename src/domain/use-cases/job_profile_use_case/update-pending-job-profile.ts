import { Not } from "typeorm";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { JobProfile, UpdatePendingJobProfileRequest } from "../../models/job-profile";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { UpdatePendingJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/update-pending-JP-use-case";

export class updatePendingJobProfile implements UpdatePendingJobProfileUseCase {
    jobProfileRepository: JobProfileDataSource;
    departmentRepository: DepartmentRepository;
    userRepository: UserRepository;
    featureRepository: FeatureRepository;
    activityLogService: ActivityLogService;

    constructor(jobProfileRepository: JobProfileDataSource, departmentRepository: DepartmentRepository, userRepository: UserRepository, featureRepository: FeatureRepository, activityLogService: ActivityLogService) {
        this.jobProfileRepository = jobProfileRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }
    
    async execute(jobProfileData: UpdatePendingJobProfileRequest): Promise<JobProfile | null> {
        if(!jobProfileData.job_profile_title || !jobProfileData.department_id || !jobProfileData.job_profile_id|| !jobProfileData.performedByUserId){
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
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
                ErrorCodes.E19,
                ErrorMessages.E19,
                true,
                ErrorTypes.DATA
            );
        }

        // check if there are department head in that department
        const department = await this.departmentRepository.findById(jobProfileData.department_id);
        // if there is no department head, "Please assign a department head to get the approval for this Job Profile"
        if(!department){
            throw new NotFoundError(
                ErrorCodes.E8,
                ErrorMessages.E8,
                true,
                ErrorTypes.DATA
            );
        } else if(!department.department_head_id){
            throw new BadRequestError(
                ErrorCodes.E19,
                ErrorMessages.E19,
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

        // Needed to check if the performedByUserId is in the users table
        const performingUser = await this.userRepository.findById(jobProfileData.performedByUserId);
        if(!performingUser){
            throw new NotFoundError(
                ErrorCodes.E11,
                ErrorMessages.E11,
                true,
                ErrorTypes.DATA
            );
        }

        // check performing user has edit permission to pending job profiles
        const userFeatures = await this.featureRepository.getFeaturesByUserId(performingUser.id);

        if(userFeatures.length === 0 || !userFeatures.find(feature => feature.feature_id === "JP005")){ // check if the user has the access to edit pending job profiles
            throw new BadRequestError(
                ErrorCodes.E7,
                ErrorMessages.E7,
                true,
                ErrorTypes.DATA
            );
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

        // log actions
        await this.activityLogService.logJobProfileAction(
            performingUser.id,
            existingJobProfile.job_profile_id,
            ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED,
            "Updated Pending Job Profile"
        );

        // exclude performedByUserId from the update data
        const { performedByUserId, job_profile_id, ...updateData } = jobProfileData;
        const updatedJobProfile = await this.jobProfileRepository.update(jobProfileData.job_profile_id, updateData) as JobProfile;
        return updatedJobProfile;
    }
}