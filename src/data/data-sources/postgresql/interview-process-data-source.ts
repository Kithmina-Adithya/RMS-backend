import { Repository } from "typeorm";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { InterviewProcessEntity } from "../../../infrastructure/entities/interview-process-entity";
import { InterviewProcessDataSource } from "../../interfaces/interview-process-datasource";
import { InterviewProcess } from "../../../domain/models/interview-process";

export class InterviewProcessRepositoryImpl implements InterviewProcessDataSource {
    private interviewProcessRepository: Repository<InterviewProcessEntity>;

    constructor() {
        this.interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
    }

    async create(name: string, vacancyId: number): Promise<InterviewProcess> {
        const entity = this.interviewProcessRepository.create({
            name,
            vacancy_id: vacancyId
        });
        const savedEntity = await this.interviewProcessRepository.save(entity);
        return {
            interview_process_id: savedEntity.interview_process_id,
            name: savedEntity.name,
            vacancy_id: savedEntity.vacancy_id,
            created_at: savedEntity.created_at,
            updated_at: savedEntity.updated_at
        };
    }

    async deleteInterviewProcessesByVacancyId(vacancyId: number): Promise<boolean> {
        const deleteResult = await this.interviewProcessRepository.delete({ vacancy_id: vacancyId });
        if(deleteResult.affected !== undefined && deleteResult.affected === 0) {
            return false; // No records deleted
        }
        return (deleteResult.affected ?? 0) > 0;
    }
}