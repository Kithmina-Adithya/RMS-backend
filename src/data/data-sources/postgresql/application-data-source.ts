import { Repository } from "typeorm";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { ApplicationData, ApplicationInfo, CreateApplicationRequest } from "../../../domain/models/applications";
import { ApplicationDataSource } from "../../interfaces/application-datasource";
import { Candidate, CreateCandidateRequest } from "../../../domain/models/candidate";

export class ApplicationRepositoryImpl implements ApplicationDataSource {
    private applicationRepository: Repository<ApplicationEntity>;

    constructor() {
        this.applicationRepository = AppDataSource.getRepository(ApplicationEntity);
    }

    async getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]> {
        const applications = await this.applicationRepository
            .createQueryBuilder("application")
            .leftJoinAndSelect("application.candidate", "candidate")
            .leftJoinAndSelect("application.selector", "selector")
            .where("application.job_profile_id = :jobProfileId", { jobProfileId })
            .andWhere("application.status = :status", { status: "Pending" })
            .getMany();

        // Map the results to match ApplicationInfo interface
        return applications.map(app => ({
            application_id: app.application_id,
            candidate_id: app.candidate_id,
            candidate_name: app.candidate.name,
            selector_id: app.selector_id ?? 0, // or handle null as needed
            selector_name: app.selector?.name ?? "", // handle case where selector might be null
        }));
    }

    async countApplicationsBySelector(selectorId: number): Promise<number> {
        return this.applicationRepository.count({ where: { selector_id: selectorId } });    
    }

    async assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean> {
        return this.applicationRepository.update({ application_id: applicationId }, { selector_id: selectorId })
            .then(result => result.affected !== undefined && result.affected > 0);
    }
    
    async countBySelector(selectorId: number): Promise<number> {
        return this.applicationRepository.count({ where: { selector_id: selectorId } });
    }

    async getShortlistCountsForVacancies(job_profile_id: number): Promise<number> {
        const count = await this.applicationRepository
            .createQueryBuilder("application")
            .where("application.job_profile_id = :jobProfileId", { jobProfileId: job_profile_id })
            .andWhere("application.status = :status", { status: "Pending" })
            .getCount();

        return count;
    }

    // Find the application by candidate email for the given job profile
    async findByCandidateEmail(email: string, job_profile_id: number): Promise<ApplicationInfo | null> {
        const application = await this.applicationRepository
            .createQueryBuilder("application")
            .leftJoinAndSelect("application.candidate", "candidate")
            .where("candidate.email = :email", { email })
            .andWhere("application.job_profile_id = :jobProfileId", { jobProfileId: job_profile_id })
            .getOne();
        if (!application) {
            return null;
        }
        return {
            application_id: application.application_id,
            candidate_id: application.candidate_id,
            candidate_name: application.candidate.name,
            selector_id: application.selector_id ?? 0,  
            selector_name: application.selector?.name ?? "",
        };
    }

    // Find the application by candidate phone number for the given job profile
    async findByCandidatePhoneNumber(phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null> {
        const application = await this.applicationRepository
            .createQueryBuilder("application")
            .leftJoinAndSelect("application.candidate", "candidate")
            .where("candidate.phone_number = :phone_number", { phone_number })
            .andWhere("application.job_profile_id = :jobProfileId", { jobProfileId: job_profile_id })
            .getOne();
        if (!application) {
            return null;
        }
        return {
            application_id: application.application_id,
            candidate_id: application.candidate_id,
            candidate_name: application.candidate.name,
            selector_id: application.selector_id ?? 0,  
            selector_name: application.selector?.name ?? "",
        };
    }

    // Create a new application using the candidate data
    async create(candidateData: Candidate, applicationData: CreateApplicationRequest): Promise<ApplicationData> {
        // add the row to the application table
        const newApplication = this.applicationRepository.create({
            candidate_id: candidateData.candidate_id,
            job_profile_id: applicationData.job_profile_id,
            status: applicationData.status || process.env.DEFAULT_APPLICATION_STATUS,
            vacancy_id: applicationData.vacancy_id,
            created_at: new Date(),
            updated_at: new Date(),
        });

        const savedApplication = await this.applicationRepository.save(newApplication);
        const applicationRecord = await this.applicationRepository.findOne({
            where: { application_id: savedApplication.application_id },
            relations: ["candidate", "selector"]
        });

        if (!applicationRecord) {
            throw new Error("Failed to retrieve the created application");
        }

        // add sample data to the application data

        return {
            application_id: applicationRecord.application_id,
            candidate_id: applicationRecord.candidate_id,
            job_profile_id: applicationRecord.job_profile_id,
            status: applicationRecord.status,
            vacancy_id: applicationRecord.vacancy_id,
            selector_id: applicationRecord.selector_id,
            name: applicationRecord.candidate.name,
            email: applicationRecord.candidate.email,
            created_at: applicationRecord.created_at,
            updated_at: applicationRecord.updated_at,
        };
    }
            
            
}