import { JobProfileDataSource } from "../../../data/interfaces/job-profile-datasource";
import { JobProfileResponse } from "../../models/job-profile";

export class GetAllJobProfilesUseCase {
    constructor(private jobProfileRepository: JobProfileDataSource) {}

    async execute(): Promise<JobProfileResponse[]> {
        return await this.jobProfileRepository.findAll();
    }
}

export class GetJobProfileByIdUseCase {
  constructor(private jobProfileRepository: JobProfileDataSource) {}

  async execute(jobProfileId: number): Promise<JobProfileResponse | null> {
    return await this.jobProfileRepository.findById(jobProfileId);
  }
}

export class GetJobProfilesByDepartmentUseCase {
  constructor(private jobProfileRepository: JobProfileDataSource) {}

  async execute(departmentId: number): Promise<JobProfileResponse[]> {
    return await this.jobProfileRepository.findByDepartmentId(departmentId);
  }
}

export class GetApprovedJobProfilesUseCase {
  constructor(private jobProfileRepository: JobProfileDataSource) {}

  async execute(): Promise<JobProfileResponse[]> {
    return await this.jobProfileRepository.findApprovedJobProfiles();
  }
}