import { DepartmentDataSource } from "../../../data/interfaces/department-datasource";
import { JobProfileDataSource } from "../../../data/interfaces/job-profile-datasource";
import { JobProfileCardViewResponse, JobProfileGetByIdResponse, JobProfileResponse } from "../../models/job-profile";

export class GetAllJobProfilesUseCase {
    constructor(private jobProfileRepository: JobProfileDataSource) {}

    async execute(): Promise<JobProfileResponse[]> {
        const job_profiles = await this.jobProfileRepository.findAll();
        return job_profiles;
    }
}

export class GetNonVacancyJobProfilesUseCase {
  constructor(private jobProfileRepository: JobProfileDataSource) {}

  async execute(): Promise<JobProfileResponse[]> {
    const job_profiles = await this.jobProfileRepository.getNonVacancyJobProfiles();
    return job_profiles;
  }
}

export class GetJobProfileByIdUseCase {
  constructor(private jobProfileRepository: JobProfileDataSource, private departmentRepository: DepartmentDataSource) {}

  async execute(jobProfileId: number): Promise<JobProfileGetByIdResponse | null> {
    const profile = await this.jobProfileRepository.findById(jobProfileId);

    if (!profile) {
      return null;
    }

    // Get department name
    const department = await this.departmentRepository.findById(profile.department_id);
    
    // Get number of users for this job profile
    const noOfUsers = profile.no_of_users || 0;
    
    // Get vacancy count
    const vacancyCount = 1; // add vacancy logic here after creating vacancy module
    
    // Calculate minimum carder amount
    const minimumCarderAmount = noOfUsers + vacancyCount;

    // You might need to get the reporting job role name instead of ID
    // This assumes you have a way to get the job role name by ID
    const reportingJobRole = await this.jobProfileRepository.getReportingJobRole(profile.reporting_job_id || 0);

    return {
      job_profile_id: profile.job_profile_id,
      job_profile_title: profile.job_profile_title,
      department_name: department?.department_name || '',
      carder_amount: profile.carder_amount,
      reporting_job_id: profile.reporting_job_id,
      reporting_job_role: reportingJobRole?.job_profile_title || '',
      knowledge: profile.knowledge || '',
      skills: profile.skills || '',
      values: profile.values || '',
      experience: profile.experience || '',
      certifications: profile.certifications || '',
      minimum_carder_amount: minimumCarderAmount,
      no_of_users: noOfUsers,
      vacancy_count: vacancyCount,
      status: profile.status
    };
  }
}

export class GetJobProfilesByDepartmentUseCase {
  constructor(private jobProfileRepository: JobProfileDataSource) {}

  async execute(department_id: number): Promise<JobProfileResponse[]> {
    return await this.jobProfileRepository.findByDepartmentId(department_id);
  }
}

// get job profiles for card view
//* Job_profile_id , Job_profile_title,Department_id, Status  only this details filter out
export class GetJobProfilesForCardViewUseCase {
  constructor(private jobProfileRepository: JobProfileDataSource) {}

  async execute(): Promise<JobProfileCardViewResponse[]> {
    const jobProfiles = await this.jobProfileRepository.findJPforCardView(); // Use the specific method
    return jobProfiles.map(({ 
      job_profile_id, 
      job_profile_title, 
      department_id, 
      department_name, 
      status,
      no_of_users
    }) => ({
      job_profile_id,
      job_profile_title,
      department_id,
      department_name,
      status,
      no_of_users: no_of_users || 0
    }));
  }
}

// export class GetApprovedJobProfilesUseCase {
//   constructor(private jobProfileRepository: JobProfileDataSource) {}

//   async execute(): Promise<JobProfileResponse[]> {
//     return await this.jobProfileRepository.findApprovedJobProfiles();
//   }
// }