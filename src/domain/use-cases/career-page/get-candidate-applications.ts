import { CareerPageRepositoryImpl } from "../../repositories/career-page-repository";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";

export class GetCandidateApplications {
  private repo: CareerPageRepositoryImpl;

  constructor(repo: CareerPageRepositoryImpl) {
    this.repo = repo;
  }

  async execute(candidate_id: number): Promise<any[]> {
    // Fetch all applications for this candidate
    const applications = await this.repo.getApplicationsByCandidate(candidate_id);

    // Map clean response
    const applicationData = applications.map(app => ({
      application_id: app.application_id,
      vacancy_id: app.vacancy?.vacancy_id,
      vacancy_title: app.vacancy?.jobProfile?.job_profile_title,
      department_name: app.vacancy?.jobProfile?.department?.department_name,
      status: app.status,
      applied_date: app.created_at,
      interviews: app.interviews?.map(inter => ({
        interview_id: inter.interview_id,
        process_name: inter.interviewProcess?.name || null,
        date: inter.date,
        time_slot: inter.time_slot,
        meeting_URL: inter.meeting_URL,
        status: inter.status,
        details: inter.details
      })) || []
    }));
    console.log('Fetched applications for candidate:', applicationData);
    return applicationData;
  }
}
