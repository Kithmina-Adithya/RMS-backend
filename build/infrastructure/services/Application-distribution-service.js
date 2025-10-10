"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationDistributionService = void 0;
const Errors_1 = require("../../utils/Errors");
const error_codes_1 = require("../../config/error.codes");
const error_types_1 = require("../../config/error.types");
class ApplicationDistributionService {
    constructor(applicationRepository, selectorRepository, vacancyRepository) {
        this.applicationRepository = applicationRepository;
        this.selectorRepository = selectorRepository;
        this.vacancyRepository = vacancyRepository;
    }
    // Distribute applications to selectors
    distributeApplicationsToSelectors(vacancyId, jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            // Get all the selectors for this vacancy
            const selectors = yield this.selectorRepository.findByVacancyId(vacancyId);
            if (!selectors || selectors.length === 0) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E8, "No selectors found for this vacancy", true, error_types_1.ErrorTypes.DATA);
            }
            // Get all pending applications for the job profile
            const pendingApplications = yield this.vacancyRepository.getApplicationIdsByJobProfileId(jobProfileId);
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
                yield this.applicationRepository.assignApplicationToSelector(application, assignedSelectorId);
                // Move to next selector (circular)
                selectorIndex = (selectorIndex + 1) % selectorIds.length;
            }
            return shuffledApplications.length;
        });
    }
    // Fisher-Yates shuffle algorithm
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    // Get distribution statistics for a vacancy
    getDistributionStats(vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            const selectors = yield this.selectorRepository.findByVacancyId(vacancyId);
            const distribution = yield Promise.all(selectors.map((selector) => __awaiter(this, void 0, void 0, function* () {
                const count = yield this.applicationRepository.countBySelector(selector.userId);
                return {
                    selectorId: selector.userId,
                    count
                };
            })));
            return {
                totalSelectors: selectors.length,
                totalApplications: distribution.reduce((sum, d) => sum + d.count, 0),
                distribution
            };
        });
    }
}
exports.ApplicationDistributionService = ApplicationDistributionService;
