import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { SelectorEntity } from "../../../infrastructure/entities/selectors-entity";
import { SelectorDataSource } from "../../interfaces/selector-datasource";
import { Selector } from "../../../domain/models/selector";
import { Repository } from "typeorm";

export class SelectorRepositoryImpl implements SelectorDataSource {
    private SelectorRepository: Repository<SelectorEntity>;

    constructor() {
        this.SelectorRepository = AppDataSource.getRepository(SelectorEntity);
    }

    async create(userId: number, vacancy_id: number): Promise<Selector> {
        const entity = this.SelectorRepository.create({ userId, vacancy_id });
        const savedEntity = await this.SelectorRepository.save(entity);
        return {
            id: savedEntity.id,
            userId: savedEntity.userId,
            vacancy_id: savedEntity.vacancy_id,
            created_at: savedEntity.created_at
        };
    }

    async deleteSelectorsByVacancyId(vacancyId: number): Promise<boolean> {
        const deleteResult = await this.SelectorRepository.delete({ vacancy_id: vacancyId });
        if(deleteResult.affected !== undefined && deleteResult.affected === 0) {
            return false; // No records deleted
        }
        return (deleteResult.affected ?? 0) > 0;
    }

    async findByVacancyId(vacancyId: number): Promise<Selector[]> {
        const selectors = await this.SelectorRepository.find({ where: { vacancy_id: vacancyId } });
        return selectors.map(selector => ({
            id: selector.id,
            userId: selector.userId,
            vacancy_id: selector.vacancy_id,
            created_at: selector.created_at
        }));
    }
}