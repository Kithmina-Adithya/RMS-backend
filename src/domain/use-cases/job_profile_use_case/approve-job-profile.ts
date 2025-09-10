import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ApproveJobProfileUseCase } from "../../interfaces/use-cases/job-profiles/approve-JP-use-case";
import { ApproveJobProfileRequest, JobProfile } from "../../models/job-profile";

export class ApproveJobProfile implements ApproveJobProfileUseCase {
    jobProfileRepository: JobProfileDataSource;
    userRepository: UserRepository;

    constructor(jobProfileRepository: JobProfileDataSource, userRepository: UserRepository) {
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
    }

    async execute(data: ApproveJobProfileRequest): Promise<JobProfile | null> {
        if (!data.job_profile_id || !data.performedByUserId || data.is_approved === undefined) {
            throw new Error("Missing required fields");
        }

        const jobProfile = await this.jobProfileRepository.findById(data.job_profile_id);
        if (!jobProfile) {
            throw new Error("Job profile not found");
        }

        // Check if the performing user is a department head (role_id 3)
        if (jobProfile.approved_by) {
            const approvingUser = await this.userRepository.findById(data.performedByUserId);
            if (!approvingUser || approvingUser.role_id !== 3) {
                throw new Error("Only department heads can approve job profiles");
            }
        }

        const updateData = {
            is_approved: data.is_approved,
            approved_by: data.performedByUserId,
            updated_at: new Date()
        };

        const updatedJobProfile = await this.jobProfileRepository.update(data.job_profile_id, updateData);
        return updatedJobProfile;
    }

}