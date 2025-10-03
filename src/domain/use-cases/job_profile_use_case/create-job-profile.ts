import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { CreateJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/create-user-use-case";
import { JobProfile, CreateJobProfileRequest } from "../../models/job-profile";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { FeatureRepository } from "../../interfaces/repositories/feature-repository";

export class CreateJobProfile implements CreateJobProfileUseCase{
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

    async execute(jobProfileData: CreateJobProfileRequest): Promise<JobProfile> {

        if(!jobProfileData.job_profile_title || !jobProfileData.department_id ){
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // Validate performedByUserId is provided
        if(!jobProfileData.performedByUserId){
            throw new BadRequestError(
                ErrorCodes.E9,
                ErrorMessages.E9,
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

        // Check for duplicate job titles within the same department
        const existingJobProfiles = await this.jobProfileRepository.findByDepartmentId(jobProfileData.department_id);
        const duplicateJobProfile = existingJobProfiles.find(jp => jp.job_profile_title.toLowerCase() === jobProfileData.job_profile_title.toLowerCase());

        if(duplicateJobProfile){
            throw new BadRequestError(
                ErrorCodes.E14,
                ErrorMessages.E14,
                true,
                ErrorTypes.DATA
            );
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

        // check performing user has create job profile feature
        const userFeatures = await this.featureRepository.getFeaturesByUserId(performingUser.id);

        // Check the role id of the performing user, if department head, set the is_approved to true, if not, false
        // call the department head id from the environment variables
        if(performingUser.role_id === parseInt(process.env.DEPARTMENT_HEAD_ID || "3")){ // 3 is the role_id for department head
            jobProfileData.status = "Active";
        } else if(userFeatures.find(feature => feature.feature_name === "JP001")){  // add correct feature id here
            jobProfileData.status = "Active";
        }else {
            jobProfileData.status = "Pending";
        }

        try {
            // Create the job profile
            const createdJobProfile = await this.jobProfileRepository.create(jobProfileData);

            // Log the activity after successful creation
            await this.activityLogService.logActivity(
                jobProfileData.performedByUserId, 
                ACTIVITY_LOG_ACTIONS.JOB_PROFILE_CREATED, 
                `Created job profile: ${jobProfileData.job_profile_title}`
            );

            return createdJobProfile;
        } catch (error: any) {
            // Log error if job profile creation fails
            await this.activityLogService.logActivity(
                jobProfileData.performedByUserId, 
                ACTIVITY_LOG_ACTIONS.JOB_PROFILE_CREATION_FAILED, 
                `Failed to create job profile: ${jobProfileData.job_profile_title}. Error: ${error.message}`
            );
            throw error;
        }
    }

}