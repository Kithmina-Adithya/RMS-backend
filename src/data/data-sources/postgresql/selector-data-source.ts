import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { SelectorEntity } from "../../../infrastructure/entities/selectors-entity";
import { SelectorDataSource } from "../../interfaces/selector-datasource";
import { Selector } from "../../../domain/models/selector";
import { In, Repository } from "typeorm";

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

    async removeSelectorsFromVacancy(vacancyId: number, userIds: number[]): Promise<boolean> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Check if any of these selectors have assigned applications with status other than "Pending"
            const selectorsWithNonPendingApplications = await queryRunner.manager
                .createQueryBuilder()
                .select('DISTINCT a.selector_id')
                .from('application', 'a')
                .innerJoin('selectors', 's', 's.userId = a.selector_id')
                .where('s.vacancy_id = :vacancyId', { vacancyId })
                .andWhere('s.userId IN (:...userIds)', { userIds })
                .andWhere('a.selector_id IS NOT NULL')
                .andWhere('a.status != :status', { status: 'Pending' })
                .getRawMany();

            // Unassign selectors from Pending applications
            await queryRunner.manager
                .createQueryBuilder()
                .update('application')
                .set({ selector_id: null })
                .where('selector_id IN (:...userIds)', { userIds })
                .andWhere('status = :status', { status: 'Pending' })
                .execute();

            // Remove selectors from the selectors table
            const result = await queryRunner.manager.delete(SelectorEntity, {
                vacancy_id: vacancyId,
                userId: In(userIds)
            });

            await queryRunner.commitTransaction();
            return (result.affected ?? 0) > 0;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error("Error removing selectors:", error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
}