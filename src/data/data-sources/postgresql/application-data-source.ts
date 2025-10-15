import { Repository } from "typeorm";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { ApplicationInfo } from "../../../domain/models/applications";
import { ApplicationDataSource } from "../../interfaces/application-datasource";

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
}