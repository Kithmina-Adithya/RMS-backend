import { Repository } from "typeorm";
import { JobProfileEntity } from "../../../infrastructure/entities/job-profile-entity";
import { JobProfileDataSource } from "../../interfaces/job-profile-datasource";
import { JobProfile, JobProfileResponse } from "../../../domain/models/job-profile";
import { AppDataSource } from "../../../infrastructure/connection/datasource";

export class JobProfileRepositoryImpl implements JobProfileDataSource{
    private JobProfileRepository: Repository<JobProfileEntity>;

    constructor(){
        this.JobProfileRepository = AppDataSource.getRepository(JobProfileEntity);
    }

    async findAll(): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            relations: ['department'],
            order: { created_at: 'DESC' }
        });
        return jobProfiles.map(this.mapToResponse);
    }

    async findById(job_profile_id: number): Promise<JobProfileResponse | null> {
        const jobProfile = await this.JobProfileRepository.findOne({
            where: { job_profile_id: job_profile_id },
            relations: ['department']
        });
        return jobProfile ? this.mapToResponse(jobProfile) : null;
    }

    async findByDepartmentId(department_Id: number): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            where: { department_id: department_Id },
            relations: ['department'],
            order: { created_at: 'DESC' }
        });
        return jobProfiles.map(this.mapToResponse);
    }

    async findApprovedJobProfiles(): Promise<JobProfileResponse[]> {
        const jobProfiles = await this.JobProfileRepository.find({
            where: { is_approved: true },
            relations: ['department'],
            order: { created_at: 'DESC' }
        });
        return jobProfiles.map(this.mapToResponse);
    }

    async create(jobProfile: Omit<JobProfile, 'job_profile_id' | 'created_at' | 'updated_at'>): Promise<JobProfileResponse> {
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

    async delete(jobProfileId: number): Promise<boolean> {
        const result = await this.JobProfileRepository.delete(jobProfileId);
        return result.affected !== undefined;
    }

    private mapToResponse(entity: JobProfileEntity): JobProfileResponse {
        return {
        job_profile_id: entity.job_profile_id,
        job_title: entity.job_title,
        department_id: entity.department_id,
        designation: entity.designation,
        skills: entity.skills,
        values: entity.values,
        knowledge: entity.knowledge,
        experience: entity.experience,
        approved_by: entity.approved_by,
        is_approved: entity.is_approved,
        created_at: entity.created_at,
        updated_at: entity.updated_at
        };
    }
}