import cron from 'node-cron';
import winston from 'winston';
import { VacancyDataSource } from '../../../data/interfaces/vacancy-datasource';
import { UserRepository } from '../../interfaces/repositories/user-repository';
import { BadRequestError } from '../../../utils/Errors';
import { ErrorCodes } from '../../../config/error.codes';
import tr from 'zod/v4/locales/tr.cjs';
import { ErrorTypes } from '../../../config/error.types';
import { Error } from 'mongoose';

export class VacancySchedulerService{
    private logger: winston.Logger;
    private vacancyRepository: VacancyDataSource;
    userRepository: UserRepository;

    constructor(logger: winston.Logger, vacancyRepository: VacancyDataSource, userRepository: UserRepository) {
        this.logger = logger;
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
    }

    // Initialize the cron job to run daily at midnight
    public initializeScheduler(): void {
        // Run every day at midnight (00:00)
        cron.schedule('0 0 * * *', async () => {
            this.logger.info('Running scheduled vacancy status update job...');
            await this.runStatusUpdates();
        });

        // Run immediately on startup to catch any missed updates
        this.logger.info('Running initial vacancy status check...');
        this.runStatusUpdates();
        
        this.logger.info('Vacancy scheduler initialized successfully');
    }

    // Run all status update operations
    private async runStatusUpdates(): Promise<void> {
        try {
            // Activate vacancies that should be open
            const activatedCount = await this.vacancyRepository.updateVacancyStatusesToActive();
            this.logger.info(`Activated ${activatedCount} vacancies`);

            // Close expired vacancies
            const closedCount = await this.vacancyRepository.closeExpiredVacancies();
            this.logger.info(`Closed ${closedCount} expired vacancies`);

        } catch (error) {
            this.logger.error('Error in scheduled vacancy status update:', error);
            throw new BadRequestError(
                ErrorCodes.E24,
                'Error performing auto vacancy status update: ' + error,
                true,
                ErrorTypes.DATA
            );
        }
    }
    
    // Manual trigger for updating vacancy statuses
    public async manualTrigger(performedById: number): Promise<{ activated: number; closed: number}> {
        this.logger.info('Manual trigger for vacancy status update initiated');
        try {
            console.log("PerformedById:", performedById);
            // Validate performedById
            if (!performedById || isNaN(performedById) || !Number.isInteger(performedById) || performedById <= 0) {
                throw new BadRequestError(
                    ErrorCodes.E24,
                    'Invalid user ID provided',
                    true,
                    ErrorTypes.DATA
                );
            }
            // Check the user has admin role
            const user = await this.userRepository.findById(performedById);
            if (!user) {
                throw new BadRequestError(
                    ErrorCodes.E24,
                    'User not found',
                    true,
                    ErrorTypes.DATA
                );
            }
            if (user.role_name !== 'Admin') {
                throw new Error('Only admin users can perform this action');
            }
            // Activate vacancies that should be open
            const activatedCount = await this.vacancyRepository.updateVacancyStatusesToActive();
            // Close expired vacancies
            const closedCount = await this.vacancyRepository.closeExpiredVacancies();

            this.logger.info(`Manual update completed: ${activatedCount} activated, ${closedCount} closed`);

            return {
                activated: activatedCount,
                closed: closedCount
            };
        } catch (error) {
            this.logger.error('Error in manual trigger:', error);
            // Re-throw if it's already a BadRequestError
            if (error instanceof BadRequestError) {
                throw error;
            }
            
            throw new BadRequestError(
                ErrorCodes.E24,
                'Error performing manual vacancy status update',
                true,
                ErrorTypes.DATA
            );
        }
    }

    public async getUpcomingVacancies(daysAhead: number = 7) {
        return await this.vacancyRepository.getUpcomingVacancies(daysAhead);
    }
}