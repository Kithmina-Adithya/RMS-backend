import { Repository } from "typeorm";
import { JobProfileEntity } from "../../../infrastructure/entities/job-profile-entity";
import { JobProfileDataSource } from "../../interfaces/job-profile-datasource";
import { JobProfile, JobProfileResponse, CreateJobProfileRequest, JobProfileReporting, JobProfileWithVacancyDetails } from "../../../domain/models/job-profile";
import { AppDataSource } from "../../../infrastructure/connection/datasource";

export class JobProfileRepositoryImpl implements JobProfileDataSource{
    private JobProfileRepository: Repository<JobProfileEntity>;

    constructor(){
        this.JobProfileRepository = AppDataSource.getRepository(JobProfileEntity);
    }

    async findAll(): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            relations: ['department', 'users'], // users relation added to count users
            order: { created_at: 'DESC' }
        });
        return jobProfiles.map(this.mapToResponse);
    }

    async findById(job_profile_id: number): Promise<JobProfileResponse | null> {
        const jobProfile = await this.JobProfileRepository.findOne({
            where: { job_profile_id: job_profile_id },
            relations: ['department', 'users'] // users relation added to count users
        });
        return jobProfile ? this.mapToResponse(jobProfile) : null;
    }

    // get job profiles and if there are vacancies for that job profile, then set a flag true
    async getNonVacancyJobProfiles(): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            relations: ['department', 'users', 'vacancies']
        });
        return jobProfiles.map(entity => ({
            ...this.mapToResponse(entity),
            has_vacancies: entity.vacancies && entity.vacancies.length > 0
        }));
    }

    async findActiveJobProfiles(job_profile_id: number): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            where: { status: 'Active', job_profile_id: job_profile_id },
            relations: ['department', 'users']
        });
        return jobProfiles.map(this.mapToResponse);
    }

    async findByDepartmentId(department_Id: number): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            where: { department_id: department_Id },
            relations: ['department'],
            order: { created_at: 'DESC' }
        });
        return jobProfiles.map(this.mapToResponse);
    }

    async create(jobProfile: CreateJobProfileRequest): Promise<JobProfileResponse> {
        const entity = this.JobProfileRepository.create(jobProfile);
        const savedEntity = await this.JobProfileRepository.save(entity);

        const fullEntity = await this.JobProfileRepository.findOne({
            where: { job_profile_id: savedEntity.job_profile_id },
            relations: ['department']
        });
        
        return this.mapToResponse(fullEntity!);
    }

    async update(jobProfileId: number, jobProfile: Partial<JobProfile>): Promise<JobProfileResponse | null> {
        await this.JobProfileRepository.update(jobProfileId, jobProfile);
        const updatedEntity = await this.JobProfileRepository.findOne({
            where: { job_profile_id: jobProfileId },
            relations: ['department']
        });
        return updatedEntity ? this.mapToResponse(updatedEntity) : null;
    }

    // handle activate and deactivate job profile
    async toggleJobProfileStatus(jobProfileId: number, status: string): Promise<JobProfile | null> {
        const jobProfile = await this.JobProfileRepository.findOne({
            where: { job_profile_id: jobProfileId }
        });    
        if (!jobProfile) {
            return null;
        }

        jobProfile.status = status;
        await this.JobProfileRepository.save(jobProfile);
        return this.mapToResponse(jobProfile);
    }

    async delete(jobProfileId: number): Promise<boolean> {
        const result = await this.JobProfileRepository.delete(jobProfileId);
        return result.affected !== undefined;
    }

    async findJPforCardView(): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            relations: ['department', 'users'],
        });
        return jobProfiles.map(this.mapToResponse);
    }

    async getReportingJobRole(jobProfileId: number): Promise<JobProfileReporting | null> {
        // validate the job profile id is 0 or other
        if (jobProfileId === 0) {
            return null;
        }

        const jobProfile = await this.JobProfileRepository.findOne({
            where: { job_profile_id: jobProfileId }
        });

        // send only the job profile title and id
        if (!jobProfile) {
            return null;
        }
        const jobProfileResponse: JobProfileReporting = {
            job_profile_id: jobProfile.job_profile_id,
            job_profile_title: jobProfile.job_profile_title,
        };
        return jobProfileResponse;
    }

    // get the vacancy details for the job profile
    // export interface JobProfileWithVacancyDetails {
    //     job_profile_id: number;
    //     job_profile_title: string;
    //     department_id: number;
    //     department_name?: string;
    //     vacancy_id: number;
    // }
    async findVacancyDetails(job_profile_id: number): Promise<JobProfileWithVacancyDetails | null> {
        const jobProfile = await this.JobProfileRepository.findOne({
            where: { job_profile_id: job_profile_id },
            relations: ['department', 'vacancies']
        });
        if (!jobProfile || !jobProfile.vacancies || jobProfile.vacancies.length === 0) {
            return null;
        }
        // return details of the first vacancy found
        const vacancy = jobProfile.vacancies[0];
        return {
            job_profile_id: jobProfile.job_profile_id,
            job_profile_title: jobProfile.job_profile_title,
            department_id: jobProfile.department_id,
            department_name: jobProfile.department?.department_name,
            vacancy_id: vacancy.vacancy_id,
        };
    }

    private mapToResponse(entity: JobProfileEntity): JobProfileResponse {
        return {
        job_profile_id: entity.job_profile_id,
        job_profile_title: entity.job_profile_title,
        department_id: entity.department_id,
        skills: entity.skills,
        values: entity.values,
        knowledge: entity.knowledge,
        experience: entity.experience,
        certifications: entity.certifications,
        carder_amount: entity.carder_amount,
        reporting_job_id: entity.reporting_job_id,
        status: entity.status,
        rejection_reason: entity.rejection_reason,
        department_name: entity.department?.department_name,
        no_of_users: entity.users?.length || 0,
        };
    }
}