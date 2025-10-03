import { ApplicationRepository } from "../../domain/interfaces/repositories/application-repository";
import { SelectorRepository } from "../../domain/interfaces/repositories/selector-repository";
import { BadRequestError } from "../../utils/Errors";
import { ErrorMessages } from "../../config/error.messages";
import { ErrorCodes} from "../../config/error.codes";
import { ErrorTypes } from "../../config/error.types";
import { VacancyRepository } from "../../domain/interfaces/repositories/vacancy-repository";


export class ApplicationDistributionService {
    private applicationRepository: ApplicationRepository;
    private selectorRepository: SelectorRepository;
    private vacancyRepository: VacancyRepository;

    constructor(
        applicationRepository: ApplicationRepository,
        selectorRepository: SelectorRepository,
        vacancyRepository: VacancyRepository    
    ) {
        this.applicationRepository = applicationRepository;
        this.selectorRepository = selectorRepository;
        this.vacancyRepository = vacancyRepository;
    }

    // Distribute applications to selectors
    async distributeApplicationsToSelectors(
        vacancyId: number,
        jobProfileId: number
    ): Promise<number> {
        // Get all the selectors for this vacancy
        const selectors = await this.selectorRepository.findByVacancyId(vacancyId);

        if (!selectors || selectors.length === 0) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "No selectors found for this vacancy",
                true,
                ErrorTypes.DATA
            );
        }

        // Get all pending applications for the job profile
        const pendingApplications = await this.vacancyRepository.getApplicationIdsByJobProfileId(
            jobProfileId
        );

        if (!pendingApplications || pendingApplications.length === 0) {
            // No applications to distribute
            return 0;
        }

        // Shuffle applications for random distribution
        const shuffledApplications = this.shuffleArray([...pendingApplications]);

        // Distribute applications evenly in round-robin fashion
        const selectorIds = selectors.map(selector => selector.userId);
        let selectorIndex = 0;

        for (const application of shuffledApplications) {
            // Assign selector in round-robin
            const assignedSelectorId = selectorIds[selectorIndex];
            
            // Update application with selector_id
            await this.applicationRepository.assignApplicationToSelector(
                application,
                assignedSelectorId
            );

            // Move to next selector (circular)
            selectorIndex = (selectorIndex + 1) % selectorIds.length;
        }

        return shuffledApplications.length;
    }

    // Fisher-Yates shuffle algorithm
    private shuffleArray<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // Get distribution statistics for a vacancy
    async getDistributionStats(vacancyId: number): Promise<{
        totalSelectors: number;
        totalApplications: number;
        distribution: { selectorId: number; count: number }[];
    }> {
        const selectors = await this.selectorRepository.findByVacancyId(vacancyId);
        
        const distribution = await Promise.all(
            selectors.map(async (selector) => {
                const count = await this.applicationRepository.countBySelector(selector.userId);
                return {
                    selectorId: selector.userId,
                    count
                };
            })
        );

        return {
            totalSelectors: selectors.length,
            totalApplications: distribution.reduce((sum, d) => sum + d.count, 0),
            distribution
        };
    }
}