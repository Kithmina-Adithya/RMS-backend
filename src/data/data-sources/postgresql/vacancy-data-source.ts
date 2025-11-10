import { In, IsNull, Repository } from "typeorm";
import { VacancyDataSource } from "../../../data/interfaces/vacancy-datasource";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";
import { Vacancy, VacancyCard, CreateVacancyRequest, UpdateVacancyRequest, InterviewProcessWithId, AssignSelectorRequest, VacancyCandidatePage, UpdateCareerPageDetails } from "../../../domain/models/vacancy";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { SelectorEntity } from "../../../infrastructure/entities/selectors-entity";
import { InterviewProcessEntity } from "../../../infrastructure/entities/interview-process-entity";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";
import { JobProfileEntity } from "../../../infrastructure/entities/job-profile-entity";

export class VacancyRepositoryImpl implements VacancyDataSource {
    private vacancyRepository: Repository<VacancyEntity>;
    private selectorRepository: Repository<SelectorEntity>;
    private interviewProcessRepository: Repository<InterviewProcessEntity>;
    private applicationRepository: Repository<ApplicationEntity>;
    private interviewRepository: Repository<InterviewEntity>;

    constructor() {
        this.vacancyRepository = AppDataSource.getRepository(VacancyEntity);
        this.selectorRepository = AppDataSource.getRepository(SelectorEntity);
        this.interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
        this.applicationRepository = AppDataSource.getRepository(ApplicationEntity);
        this.interviewRepository = AppDataSource.getRepository(InterviewEntity);
    }

    // get details of all vacancies for vacancy cards
    async getAllVacancyDetails(): Promise<VacancyCard[]> {
        const vacancies = await this.vacancyRepository.find({
            relations: ['jobProfile', 'jobProfile.department'],
            order: { created_at: 'DESC' }
        });
        return vacancies.map(vacancy => ({
            vacancy_id: vacancy.vacancy_id,
            job_profile_id: vacancy.job_profile_id,
            job_profile_title: vacancy.jobProfile?.job_profile_title || '',
            department_name: vacancy.jobProfile?.department?.department_name || '',
            count: vacancy.count,
            start_date: vacancy.start_date,
            end_date: vacancy.end_date,
            status: vacancy.status,
            job_type: vacancy.job_type,
            description: vacancy.jobProfile?.description || '',
            requirements: vacancy.jobProfile?.requirements || '',
            additional_details: vacancy.additional_details || '',
            work_location_type: vacancy.work_location_type || '',
        })) as VacancyCard[];
    }

    // get selector ids by vacancy id
    async getSelectorIdsByVacancyId(vacancyId: number): Promise<number[]> {
        const selectors = await this.selectorRepository.find({
            where: { vacancy_id: vacancyId }
        });
        return selectors.map(s => s.userId);
    }   

    // get vacancies by department id for vacancy cards
    async getVacanciesByDepartmentId(departmentId: number): Promise<VacancyCard[]> {
        const vacancies = await this.vacancyRepository.find({
            relations: ['jobProfile', 'jobProfile.department'],
            where: { jobProfile: { department: { department_id: departmentId } } },
            order: { created_at: 'DESC' }
        }); 
        return vacancies.map(vacancy => ({
            vacancy_id: vacancy.vacancy_id,
            job_profile_id: vacancy.job_profile_id,
            job_profile_title: vacancy.jobProfile?.job_profile_title || '',
            department_name: vacancy.jobProfile?.department?.department_name || '',
            count: vacancy.count,
            start_date: vacancy.start_date,
            end_date: vacancy.end_date,
            status: vacancy.status,
            job_type: vacancy.job_type,
            description: vacancy.jobProfile?.description || '',
            requirements: vacancy.jobProfile?.requirements || '',
            additional_details: vacancy.additional_details || '',
            work_location_type: vacancy.work_location_type || '',
        })) as VacancyCard[];
    }

    // Get active vacancies by department id for candidate page
    async getActiveVacanciesByDepartmentId(departmentId: number): Promise<VacancyCandidatePage[]> {
        const vacancies = await this.vacancyRepository.find({
            where: {
                status: process.env.ACTIVE_STATUS,
                jobProfile: { department: { department_id: departmentId } }
            },
            relations: [
                'jobProfile',
                'jobProfile.department',
                'selectors',
                'selectors.user',
                'interviews',
                'interviews.interviewUsers',
                'interviews.interviewUsers.user'
            ],
            order: { created_at: 'DESC' }
        });
        // Get recruited count for each vacancy
        const vacancyCompletionData = await Promise.all(
            vacancies.map(async (vacancy) => {
                const recruitedCount = await AppDataSource
                    .createQueryBuilder()
                    .select('COUNT(DISTINCT a.application_id)', 'count')
                    .from('application', 'a')
                    .where('a.job_profile_id = :job_profile_id', { job_profile_id: vacancy.job_profile_id })
                    .andWhere('a.status = :status', { status: 'Recruited' })
                    .getRawOne();

                return {
                    vacancy_id: vacancy.vacancy_id,
                    recruited: parseInt(recruitedCount?.count || '0')
                };
            })
        );
        
        // Create a map for quick lookup
        const recruitedMap = new Map(
            vacancyCompletionData.map(item => [item.vacancy_id, item.recruited])
        );

        return vacancies.map(vacancy => {
            // Get unique selectors for this vacancy
            const selectors = vacancy.selectors?.map(s => ({
                id: s.userId,
                name: s.user?.name || ''
            })) || [];

            // Get unique interviewers from all interviews related to this vacancy
            const interviewerMap = new Map<number, string>();
            vacancy.interviews?.forEach(interview => {
                interview.interviewUsers?.forEach(iu => {
                    if (iu.user) {
                        interviewerMap.set(iu.userId, iu.user.name || '');
                    }
                });
            });

            const interviewers = Array.from(interviewerMap.entries()).map(([id, name]) => ({
                id,
                name
            }));

            // Calculate vacancy completion percentage
            const recruitedCount = recruitedMap.get(vacancy.vacancy_id) || 0;
            const currentVacancyCount = vacancy.count;
            const totalVacancyCount = recruitedCount + currentVacancyCount;
            
            const vacancyCompletion = totalVacancyCount > 0 
                ? Math.round((recruitedCount / totalVacancyCount) * 100) 
                : 0;

            return {
                vacancy_id: vacancy.vacancy_id,
                job_profile_id: vacancy.job_profile_id,
                job_profile_title: vacancy.jobProfile?.job_profile_title || '',
                department_id: vacancy.jobProfile?.department?.department_id || 0,
                department_name: vacancy.jobProfile?.department?.department_name || '',
                carder_amount: vacancy.jobProfile?.carder_amount || 0,
                count: vacancy.count,
                start_date: vacancy.start_date,
                end_date: vacancy.end_date,
                status: vacancy.status,
                selectors: selectors,
                interviewers: interviewers,
                vacancy_completion: vacancyCompletion,
                job_type: vacancy.job_type,
                description: vacancy.jobProfile?.description || '',
                requirements: vacancy.jobProfile?.requirements || '',
                additional_details: vacancy.additional_details || '',
                work_location_type: vacancy.work_location_type || '',
            } as VacancyCandidatePage;
        });
    }

    // find active vacancies by job profile id
    async findActiveVacanciesByJobProfileId(jobProfileId: number): Promise<Vacancy[]> {
        const vacancies = await this.vacancyRepository.find({
            where: {
                job_profile_id: jobProfileId,
                status: process.env.ACTIVE_STATUS
            },
            relations: ['selectors', 'interviewProcesses']
        });
        
        return vacancies.map(vacancy => ({
            vacancy_id: vacancy.vacancy_id,
            job_profile_id: vacancy.job_profile_id,
            count: vacancy.count,
            start_date: vacancy.start_date,
            end_date: vacancy.end_date,
            status: vacancy.status,
            cv_selectors: vacancy.selectors?.map(s => s.userId) || [],
            interview_process: vacancy.interviewProcesses?.map(ip => ip.name) || [],
            created_at: vacancy.created_at,
            updated_at: vacancy.updated_at,
            job_type: vacancy.job_type,
            description: vacancy.jobProfile?.description || '',
            requirements: vacancy.jobProfile?.requirements || '',
            additional_details: vacancy.additional_details || '',
            work_location_type: vacancy.work_location_type || '',
        })) as Vacancy[];
    }

    // get vacancy details by id for vacancy card
    async getVacancyById(vacancyId: number): Promise<Vacancy | null> {
        // Add validation
        if (!vacancyId || isNaN(vacancyId) || vacancyId <= 0) {
            throw new Error(`Invalid vacancy ID: ${vacancyId}`);
        }

        const vacancy = await this.vacancyRepository.findOne({
            where: { vacancy_id: vacancyId },
            relations: [
                'jobProfile', 
                'jobProfile.department',
                'jobProfile.users',
                'selectors',
                'selectors.user',
                'interviewProcesses'
            ]
        }); 
        if (!vacancy) {
            return null;
        }   

        // Get application count for this vacancy
        const applicationCount = await AppDataSource
            .createQueryBuilder()
            .select('COUNT(DISTINCT a.application_id)', 'count')
            .from('application', 'a')
            .where('a.job_profile_id = :job_profile_id', { job_profile_id: vacancy.job_profile_id })
            .getRawOne();

        // Calculate maximum vacancy count
        // carder_amount - current_number of users with this job profile
        const carderAmount = vacancy.jobProfile?.carder_amount || 0;
        const currentUsers = vacancy.jobProfile?.users?.length || 0;
        const maxVacancyCount = carderAmount - currentUsers;

        return {
            vacancy_id: vacancy.vacancy_id,
            job_profile_id: vacancy.job_profile_id,
            job_profile_title: vacancy.jobProfile?.job_profile_title || '',
            count: vacancy.count,
            start_date: vacancy.start_date,
            end_date: vacancy.end_date,
            status: vacancy.status,
            application_count: parseInt(applicationCount?.count || '0'),
            max_vacancy_count: maxVacancyCount,
            job_type: vacancy.job_type,
            description: vacancy.jobProfile?.description || '',
            requirements: vacancy.jobProfile?.requirements || '',
            additional_details: vacancy.additional_details || '',
            work_location_type: vacancy.work_location_type || '',
            selector_details: vacancy.selectors?.map(s => ({
                id: s.userId,
                name: s.user?.name || ''
            })) || [],
            interview_process: vacancy.interviewProcesses?.map(ip => ip.name) || [],
        } as Vacancy;
    }

    // get application ids by job profile id, status -> "Pending" only
    async getApplicationIdsByJobProfileId(jobProfileId: number): Promise<number[]> {
        const applications = await AppDataSource
            .getRepository(ApplicationEntity)
            .find({
                where: {
                    job_profile_id: jobProfileId,
                    status: 'Pending',
                    selector_id: IsNull()
                },
                select: ['application_id']
            });

        return applications.map(app => app.application_id);
    }
    

    // get interview process by vacancy id
    async getInterviewProcessById(vacancyId: number): Promise<InterviewProcessWithId[]> {
        const vacancy = await this.vacancyRepository.findOne({
            where: { vacancy_id: vacancyId },
            relations: ['interviewProcesses']
        });

        return vacancy?.interviewProcesses.map(ip => ({
            interview_process_id: ip.interview_process_id,
            name: ip.name
        })) || [];
    }

    async createVacancy(vacancyData: CreateVacancyRequest): Promise<Vacancy> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Create the vacancy entity
            const vacancyEntity = this.vacancyRepository.create({
                job_profile_id: vacancyData.job_profile_id,
                start_date: vacancyData.start_date,
                end_date: vacancyData.end_date,
                count: vacancyData.count,
                status: vacancyData.status,
                additional_details: vacancyData.additional_details,
                job_type: vacancyData.job_type,
                work_location_type: vacancyData.work_location_type,
            });

            // Save the vacancy
            const savedVacancy = await queryRunner.manager.save(VacancyEntity, vacancyEntity);

            // Create selectors if provided
            if (vacancyData.cv_selectors && vacancyData.cv_selectors.length > 0) {
                const selectorEntities = vacancyData.cv_selectors.map(userId => 
                    this.selectorRepository.create({
                        userId: userId,
                        vacancy_id: savedVacancy.vacancy_id
                    })
                );
                await queryRunner.manager.save(SelectorEntity, selectorEntities);
            }

            // Create interview processes if provided
            if (vacancyData.interview_process && vacancyData.interview_process.length > 0) {
                const interviewProcessEntities = vacancyData.interview_process.map(processName => 
                    this.interviewProcessRepository.create({
                        name: processName,
                        vacancy_id: savedVacancy.vacancy_id
                    })
                );
                await queryRunner.manager.save(InterviewProcessEntity, interviewProcessEntities);
            }

            // update the job profile details
            if (vacancyData.requirements || vacancyData.description) {
                await queryRunner.manager.update(
                    JobProfileEntity,
                    { job_profile_id: vacancyData.job_profile_id },
                    {
                        description: vacancyData.description,
                        requirements: vacancyData.requirements,
                        updated_at: new Date()
                    }
                );
            }

            await queryRunner.commitTransaction();

            // Fetch the complete vacancy with relations
            const completeVacancy = await this.vacancyRepository.findOne({
                where: { vacancy_id: savedVacancy.vacancy_id },
                relations: ['jobProfile', 'selectors', 'interviewProcesses']
            });

            if (!completeVacancy) {
                throw new Error("Failed to retrieve created vacancy");
            }

            return {
                vacancy_id: completeVacancy.vacancy_id,
                job_profile_id: completeVacancy.job_profile_id,
                start_date: completeVacancy.start_date,
                end_date: completeVacancy.end_date,
                count: completeVacancy.count,
                status: completeVacancy.status,
                cv_selectors: completeVacancy.selectors.map(s => s.userId),
                interview_process: completeVacancy.interviewProcesses.map(ip => ip.name),
                job_type: completeVacancy.job_type,
                description: completeVacancy.jobProfile.description,
                requirements: completeVacancy.jobProfile.requirements,
                additional_details: completeVacancy.additional_details,
                work_location_type: completeVacancy.work_location_type,
                created_at: completeVacancy.created_at,
                updated_at: completeVacancy.updated_at
            } as Vacancy;

        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // Update vacancy details
    async updateVacancy(vacancyData: UpdateVacancyRequest): Promise<Vacancy> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // check if vacancy exists
            const existingVacancy = await this.vacancyRepository.findOne({ where: { vacancy_id: vacancyData.vacancy_id } });
            if (!existingVacancy) {
                throw new Error("Vacancy not found");
            }

            // update vacancy basic details
            const updateData: Partial<VacancyEntity> = {};
            if (vacancyData.count !== undefined) updateData.count = vacancyData.count;
            if (vacancyData.start_date !== undefined) updateData.start_date = vacancyData.start_date;
            if (vacancyData.end_date !== undefined) updateData.end_date = vacancyData.end_date;
            if (vacancyData.status !== undefined) updateData.status = vacancyData.status;
            if (vacancyData.additional_details !== undefined) updateData.additional_details = vacancyData.additional_details;
            if (vacancyData.job_type !== undefined) updateData.job_type = vacancyData.job_type;
            if (vacancyData.work_location_type !== undefined) updateData.work_location_type = vacancyData.work_location_type;

            if (Object.keys(updateData).length > 0) {
                await queryRunner.manager.update(
                    VacancyEntity,
                    { vacancy_id: vacancyData.vacancy_id },
                    updateData
                );
            }

            // Handle selector updates
            if (vacancyData.added_selectors && vacancyData.added_selectors.length > 0) {
                // Add new selectors
                const newSelectors = vacancyData.added_selectors.map(userId =>
                    this.selectorRepository.create({
                        userId: userId,
                        vacancy_id: vacancyData.vacancy_id
                    })
                );
                await queryRunner.manager.save(SelectorEntity, newSelectors);
            }
            
            // Add new interview processes if provided
            if (vacancyData.interview_process && vacancyData.interview_process.length > 0) {
                // Get existing interview processes for this vacancy
                const existingInterviewProcesses = await queryRunner.manager.find(InterviewProcessEntity, {
                    where: { vacancy_id: vacancyData.vacancy_id }
                });

                const existingProcessNames = existingInterviewProcesses.map(ip => ip.name);

                // Filter out only the NEW interview processes (ones that don't exist yet)
                const newProcessNames = vacancyData.interview_process.filter(
                    processName => !existingProcessNames.includes(processName)
                );

                // Only proceed if there are new processes to add
                if (newProcessNames.length > 0) {
                    // Create new interview processes
                    const newInterviewProcesses = newProcessNames.map(processName =>
                        this.interviewProcessRepository.create({
                            name: processName,
                            vacancy_id: vacancyData.vacancy_id
                        })
                    );

                    await queryRunner.manager.save(InterviewProcessEntity, newInterviewProcesses);

                    // Get all applications with "Selected" or "Interview Processing" status for this vacancy
                    const selectedApplications = await queryRunner.manager.find(ApplicationEntity, {
                        where: { 
                            vacancy_id: vacancyData.vacancy_id,
                            status: In([process.env.SELECTED_STATUS || 'Selected', process.env.INTERVIEW_PROCESSING_STATUS || 'Interview Processing'])
                        }
                    });

                    // If there are selected applications, create pending interviews for each NEW interview process
                    if (selectedApplications && selectedApplications.length > 0) {
                        // Get the newly created interview processes from DB (to get their IDs)
                        const newInterviewProcessesFromDB = await queryRunner.manager.find(InterviewProcessEntity, {
                            where: { 
                                vacancy_id: vacancyData.vacancy_id,
                                name: In(newProcessNames)
                            }
                        });

                        // Create pending interviews for each selected application and each NEW interview process
                        const pendingInterviews: InterviewEntity[] = [];
                        for (const application of selectedApplications) {
                            for (const process of newInterviewProcessesFromDB) {
                                const pendingInterview = queryRunner.manager.create(InterviewEntity, {
                                    interview_process_id: process.interview_process_id,
                                    vacancy_id: vacancyData.vacancy_id,
                                    application_id: application.application_id,
                                    status: 'Pending'
                                });
                                pendingInterviews.push(pendingInterview);
                            }
                        }

                        if (pendingInterviews.length > 0) {
                            await queryRunner.manager.save(InterviewEntity, pendingInterviews);
                        }
                    }
                }
            }

            // update the job profile details
            if (vacancyData.requirements || vacancyData.description) {
                await queryRunner.manager.update(
                    JobProfileEntity,
                    { job_profile_id: vacancyData.job_profile_id },
                    {
                        description: vacancyData.description,
                        requirements: vacancyData.requirements,
                        updated_at: new Date()
                    }
                );
            }

            await queryRunner.commitTransaction();

            // Fetch the updated vacancy with all relations
            const updatedVacancy = await this.vacancyRepository.findOne({
                where: { vacancy_id: vacancyData.vacancy_id },
                relations: [
                    'jobProfile',
                    'jobProfile.department',
                    'jobProfile.users',
                    'selectors',
                    'selectors.user',
                    'interviewProcesses'
                ]
            });

            if (!updatedVacancy) {
                throw new Error("Failed to retrieve updated vacancy");
            }

            // Get application count for this vacancy
            const applicationCount = await AppDataSource
                .createQueryBuilder()
                .select('COUNT(DISTINCT a.application_id)', 'count')
                .from('application', 'a')
                .where('a.job_profile_id = :job_profile_id', { job_profile_id: updatedVacancy.job_profile_id })
                .getRawOne();

            // Calculate maximum vacancy count
            const carderAmount = updatedVacancy.jobProfile?.carder_amount || 0;
            const currentUsers = updatedVacancy.jobProfile?.users?.length || 0;
            const maxVacancyCount = carderAmount - currentUsers;

            return {
                vacancy_id: updatedVacancy.vacancy_id,
                job_profile_id: updatedVacancy.job_profile_id,
                count: updatedVacancy.count,
                start_date: updatedVacancy.start_date,
                end_date: updatedVacancy.end_date,
                status: updatedVacancy.status,
                application_count: parseInt(applicationCount?.count || '0'),
                max_vacancy_count: maxVacancyCount,
                selector_details: updatedVacancy.selectors?.map(s => ({
                    id: s.userId,
                    name: s.user?.name || ''
                })) || [],
                interview_process: updatedVacancy.interviewProcesses?.map(ip => ip.name) || [],
                created_at: updatedVacancy.created_at,
                updated_at: updatedVacancy.updated_at,
                job_type: updatedVacancy.job_type,
                description: updatedVacancy.jobProfile.description,
                requirements: updatedVacancy.jobProfile.requirements,
                additional_details: updatedVacancy.additional_details,
                work_location_type: updatedVacancy.work_location_type
            } as Vacancy;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error("Error updating vacancy:", error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // Assign selectors to applications for a vacancy
    async assignSelectorsToApplications(vacancyData: AssignSelectorRequest): Promise<Vacancy> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // First, get all application IDs for this vacancy's job_profile
            const allApplicationIds = await this.getApplicationIdsByJobProfileId(
                (await this.getVacancyById(vacancyData.vacancy_id))!.job_profile_id
            );

            // Clear selector_id for all applications of this vacancy (set to NULL)
            if (allApplicationIds.length > 0) {
                await queryRunner.manager
                    .createQueryBuilder()
                    .update('application')
                    .set({ selector_id: null })
                    .where('application_id IN (:...ids)', { ids: allApplicationIds })
                    .execute();
            }
                
            // Update selector_id for each assigned application
            for (const assignment of vacancyData.selector_assignments) {
                if (assignment.application_ids.length > 0) {
                    await queryRunner.manager
                        .createQueryBuilder()
                        .update('application')
                        .set({ selector_id: assignment.selector_id })
                        .where('application_id IN (:...ids)', { ids: assignment.application_ids })
                        .execute();
                }
            }

            await queryRunner.commitTransaction();

            // Fetch the updated vacancy with all relations
            const updatedVacancy = await this.getVacancyById(vacancyData.vacancy_id);
            
            if (!updatedVacancy) {
                throw new Error("Failed to retrieve vacancy after assigning selectors");
            }

            return updatedVacancy;

        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error("Error assigning selectors to applications:", error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // update vacancy status where start date is today or in the past
    async updateVacancyStatusesToActive(): Promise<number> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Set to beginning of day

            // Find all vacancies
            const result = await queryRunner.manager
                .createQueryBuilder()
                .update(VacancyEntity)
                .set({ 
                    status: process.env.ACTIVE_STATUS,
                    updated_at: new Date()
                })
                .where('start_date <= :today', { today })
                .andWhere('status != :status', { status: process.env.ACTIVE_STATUS})
                .andWhere('(end_date >= :today OR end_date IS NULL)', { today })
                .execute();

            await queryRunner.commitTransaction();
            
            return result.affected || 0;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error('Error updating vacancy statuses to Active:', error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // Close expired vacancies where end date has passed
    async closeExpiredVacancies(): Promise<number> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const result = await queryRunner.manager
                .createQueryBuilder()
                .update(VacancyEntity)
                .set({ 
                    status: 'Closed',
                    updated_at: new Date()
                })
                .where('end_date < :today', { today })
                .andWhere('status != :status', { status: 'Closed' })
                .andWhere('status = :activeStatus', { activeStatus: process.env.ACTIVE_STATUS })
                .execute();

            await queryRunner.commitTransaction();
            
            return result.affected || 0;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error('Error closing expired vacancies:', error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // Get upcoming vacancies 
    async getUpcomingVacancies(daysAhead: 3): Promise<VacancyCard[]> {
        const today = new Date();
        const todayUTC = new Date(Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            0, 0, 0, 0
        ));

        const futureDate = new Date(todayUTC);
        futureDate.setUTCDate(futureDate.getUTCDate() + daysAhead);

        const vacancies = await this.vacancyRepository
            .createQueryBuilder('vacancy')
            .leftJoinAndSelect('vacancy.jobProfile', 'jobProfile')
            .leftJoinAndSelect('jobProfile.department', 'department')
            .where('vacancy.start_date >= :today', { today: todayUTC }) 
            .andWhere('vacancy.start_date <= :futureDate', { futureDate })
            .orderBy('vacancy.start_date', 'ASC')
            .getMany();

        return vacancies.map(vacancy => ({
            vacancy_id: vacancy.vacancy_id,
            job_profile_id: vacancy.job_profile_id,
            job_profile_title: vacancy.jobProfile?.job_profile_title || '',
            department_name: vacancy.jobProfile?.department?.department_name || '',
            count: vacancy.count,
            start_date: vacancy.start_date,
            end_date: vacancy.end_date,
            status: vacancy.status,
            job_type: vacancy.job_type,
            description: vacancy.jobProfile?.description || '',
            requirements: vacancy.jobProfile?.requirements || '',
            additional_details: vacancy.additional_details || '',
            work_location_type: vacancy.work_location_type || '',
        })) as VacancyCard[];
    }

    // Delete upcoming vacancy by id
    async deleteVacancy(vacancyId: number): Promise<boolean> {
        const deletedVacancy = await this.vacancyRepository.findOne({
            where: { vacancy_id: vacancyId },
            relations: ['jobProfile', 'jobProfile.department']
        });

        if (!deletedVacancy) {
            throw new Error(`Vacancy with ID ${vacancyId} not found`);
        }

        const result = await this.vacancyRepository.delete(deletedVacancy.vacancy_id);
        return (result.affected ?? 0) > 0;
    }

    // Get active vacancies for candidates page
    async getActiveVacancies(): Promise<VacancyCandidatePage[]> {
        return this.getVacancies({ status: process.env.ACTIVE_STATUS || 'Active' });
    }

    // Get all vacancies for candidates page
    async getAllVacancies(): Promise<VacancyCandidatePage[]> {
        return this.getVacancies();
    }

    // Private helper method that handles the shared logic
    private async getVacancies(whereCondition?: any): Promise<VacancyCandidatePage[]> {
        const vacancies = await this.vacancyRepository.find({
            where: whereCondition,
            relations: [
                'jobProfile',
                'jobProfile.department',
                'selectors',
                'selectors.user',
                'interviews',
                'interviews.interviewUsers',
                'interviews.interviewUsers.user'
            ],
            order: { created_at: 'DESC' }
        });

        // Get recruited count for each vacancy
        const vacancyCompletionData = await Promise.all(
            vacancies.map(async (vacancy) => {
                const recruitedCount = await AppDataSource
                    .createQueryBuilder()
                    .select('COUNT(DISTINCT a.application_id)', 'count')
                    .from('application', 'a')
                    .where('a.vacancy_id = :vacancy_id', { vacancy_id: vacancy.vacancy_id })
                    .andWhere('a.status = :status', { status: 'Recruited' })
                    .getRawOne();

                return {
                    vacancy_id: vacancy.vacancy_id,
                    recruited: parseInt(recruitedCount?.count || '0')
                };
            })
        );

        // Create a map for quick lookup
        const recruitedMap = new Map(
            vacancyCompletionData.map(item => [item.vacancy_id, item.recruited])
        );

        return vacancies.map(vacancy => {
            // Get unique selectors for this vacancy
            const selectors = vacancy.selectors?.map(s => ({
                id: s.userId,
                name: s.user?.name || ''
            })) || [];

            // Get unique interviewers from all interviews related to this vacancy
            const interviewerMap = new Map<number, string>();
            vacancy.interviews?.forEach(interview => {
                interview.interviewUsers?.forEach(iu => {
                    if (iu.user) {
                        interviewerMap.set(iu.userId, iu.user.name || '');
                    }
                });
            });

            const interviewers = Array.from(interviewerMap.entries()).map(([id, name]) => ({
                id,
                name
            }));

            // Calculate vacancy completion percentage
            const recruitedCount = recruitedMap.get(vacancy.vacancy_id) || 0;
            const currentVacancyCount = vacancy.count;
            const totalVacancyCount = recruitedCount + currentVacancyCount;
            
            const vacancyCompletion = totalVacancyCount > 0 
                ? Math.round((recruitedCount / totalVacancyCount) * 100) 
                : 0;

            return {
                vacancy_id: vacancy.vacancy_id,
                job_profile_id: vacancy.job_profile_id,
                job_profile_title: vacancy.jobProfile?.job_profile_title || '',
                department_name: vacancy.jobProfile?.department?.department_name || '',
                carder_amount: vacancy.jobProfile?.carder_amount || 0,
                count: vacancy.count,
                start_date: vacancy.start_date,
                end_date: vacancy.end_date,
                status: vacancy.status,
                selectors: selectors,
                interviewers: interviewers,
                vacancy_completion: vacancyCompletion,
                job_type: vacancy.job_type,
                description: vacancy.jobProfile?.description || '',
                requirements: vacancy.jobProfile?.requirements || '',
                additional_details: vacancy.additional_details || '',
                work_location_type: vacancy.work_location_type || '',
            } as VacancyCandidatePage;
        });
    }

    async updateCareerPageDetails(details: UpdateCareerPageDetails): Promise<Vacancy> {
        const updateData: Partial<VacancyEntity> = {
            job_type: details.job_type,
            additional_details: details.additional_details,
            work_location_type: details.work_location_type,
            updated_at: new Date()
        };
        await AppDataSource.getRepository(VacancyEntity).update(details.vacancy_id, updateData);
        const updatedVacancy = await AppDataSource.getRepository(VacancyEntity).findOneBy({ vacancy_id: details.vacancy_id });
        if (!updatedVacancy) {
            throw new Error("Failed to update career page details");
        }

        // update the job profile description and requirements as well
        await AppDataSource.getRepository(JobProfileEntity).update(updatedVacancy.job_profile_id, {
            description: details.description,
            requirements: details.requirements,
            updated_at: new Date()
        });

        const jobProfileUpdateResult = await AppDataSource.getRepository(JobProfileEntity).findOneBy({ job_profile_id: updatedVacancy.job_profile_id });
        if (!jobProfileUpdateResult) {
            throw new Error("Failed to update job profile details");
        }

        return {
            vacancy_id: updatedVacancy.vacancy_id,
            job_profile_id: updatedVacancy.job_profile_id,
            count: updatedVacancy.count,
            start_date: updatedVacancy.start_date,
            end_date: updatedVacancy.end_date,
            status: updatedVacancy.status,
            job_type: updatedVacancy.job_type,
            description: jobProfileUpdateResult.description,
            requirements: jobProfileUpdateResult.requirements,
            additional_details: updatedVacancy.additional_details,
            work_location_type: updatedVacancy.work_location_type,
            created_at: updatedVacancy.created_at,
            updated_at: updatedVacancy.updated_at
        } as Vacancy;
    }
}