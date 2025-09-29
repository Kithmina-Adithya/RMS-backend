// import { JobProfile } from "../../models/job-profile";
// import { ToggleStatusJobProfileRequest } from "../../models/job-profile";
// import { ToggleStatusJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/toggle-status-JP-use-case";
// import { JobProfileDataSource } from "../../../data/interfaces/job-profile-datasource";
// import { UserRepository } from "../../interfaces/repositories/user-repository";
// import { ErrorMessages } from "../../../config/error.messages";
// import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
// import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";


// export class ToggleStatusJobProfile implements ToggleStatusJobProfileUseCase {
//     jobProfileRepository: JobProfileDataSource;
//     userRepository: UserRepository;
//     activityLogService: ActivityLogService;

//     constructor(jobProfileRepository: JobProfileDataSource, userRepository: UserRepository, activityLogService: ActivityLogService) {
//         this.jobProfileRepository = jobProfileRepository;
//         this.userRepository = userRepository;
//         this.activityLogService = activityLogService;
//     }

//     async execute(jobProfileData: ToggleStatusJobProfileRequest): Promise<JobProfile | null> {
//         if (!jobProfileData.job_profile_id || !jobProfileData.performedByUserId || jobProfileData.is_active === undefined) {
//             throw new Error(ErrorMessages.E13); // missing required fields
//         }

//         const jobProfile = await this.jobProfileRepository.findById(jobProfileData.job_profile_id);
//         if (!jobProfile) {
//             throw new Error(ErrorMessages.E8); // not found
//         }

//         // validate the user
//         const user = await this.userRepository.findById(jobProfileData.performedByUserId);
//         if (!user) {
//             throw new Error(ErrorMessages.E11); // user not found
//         }
//         // the user must be an hr (HR 2`) or department head (role_id 3)
//         if (user.role_id !== parseInt(process.env.HR_USER_ID || "2") && user.role_id !== parseInt(process.env.DEPARTMENT_HEAD_ID || "3")) {
//             throw new Error(ErrorMessages.E7); // user not authorized
//         }

//         jobProfile.is_active = jobProfileData.is_active;
//         jobProfile.updated_at = new Date();

//         // add the activity log
//         await this.activityLogService.logActivity(jobProfileData.performedByUserId, ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED, `Toggled job profile ID: ${jobProfileData.job_profile_id} to ${jobProfileData.is_active ? 'active' : 'inactive'}`);

//         // update the job profile
//         const updateJobProfile = await this.jobProfileRepository.update(jobProfileData.job_profile_id, jobProfile);
//         return updateJobProfile;
//     }
// // }