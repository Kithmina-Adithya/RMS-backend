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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VacancySchedulerService = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const Errors_1 = require("../../../utils/Errors");
const error_codes_1 = require("../../../config/error.codes");
const error_types_1 = require("../../../config/error.types");
const mongoose_1 = require("mongoose");
class VacancySchedulerService {
    constructor(logger, vacancyRepository, userRepository) {
        this.logger = logger;
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
    }
    // Initialize the cron job to run daily at midnight
    initializeScheduler() {
        // Run every day at midnight (00:00)
        node_cron_1.default.schedule('0 0 * * *', () => __awaiter(this, void 0, void 0, function* () {
            this.logger.info('Running scheduled vacancy status update job...');
            yield this.runStatusUpdates();
        }));
        // Run immediately on startup to catch any missed updates
        this.logger.info('Running initial vacancy status check...');
        this.runStatusUpdates();
        this.logger.info('Vacancy scheduler initialized successfully');
    }
    // Run all status update operations
    runStatusUpdates() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Activate vacancies that should be open
                const activatedCount = yield this.vacancyRepository.updateVacancyStatusesToActive();
                this.logger.info(`Activated ${activatedCount} vacancies`);
                // Close expired vacancies
                const closedCount = yield this.vacancyRepository.closeExpiredVacancies();
                this.logger.info(`Closed ${closedCount} expired vacancies`);
            }
            catch (error) {
                this.logger.error('Error in scheduled vacancy status update:', error);
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E24, 'Error performing auto vacancy status update', true, error_types_1.ErrorTypes.DATA);
            }
        });
    }
    // Manual trigger for updating vacancy statuses
    manualTrigger(performedById) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.info('Manual trigger for vacancy status update initiated');
            try {
                console.log("PerformedById:", performedById);
                // Validate performedById
                if (!performedById || isNaN(performedById) || !Number.isInteger(performedById) || performedById <= 0) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E24, 'Invalid user ID provided', true, error_types_1.ErrorTypes.DATA);
                }
                // Check the user has admin role
                const user = yield this.userRepository.findById(performedById);
                if (!user) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E24, 'User not found', true, error_types_1.ErrorTypes.DATA);
                }
                if (user.role_name !== 'Admin') {
                    throw new mongoose_1.Error('Only admin users can perform this action');
                }
                // Activate vacancies that should be open
                const activatedCount = yield this.vacancyRepository.updateVacancyStatusesToActive();
                // Close expired vacancies
                const closedCount = yield this.vacancyRepository.closeExpiredVacancies();
                this.logger.info(`Manual update completed: ${activatedCount} activated, ${closedCount} closed`);
                return {
                    activated: activatedCount,
                    closed: closedCount
                };
            }
            catch (error) {
                this.logger.error('Error in manual trigger:', error);
                // Re-throw if it's already a BadRequestError
                if (error instanceof Errors_1.BadRequestError) {
                    throw error;
                }
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E24, 'Error performing manual vacancy status update', true, error_types_1.ErrorTypes.DATA);
            }
        });
    }
    getUpcomingVacancies(daysAhead = 7) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.vacancyRepository.getUpcomingVacancies(daysAhead);
        });
    }
}
exports.VacancySchedulerService = VacancySchedulerService;
