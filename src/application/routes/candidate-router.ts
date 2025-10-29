import express from "express";
import { Request, Response } from "express";
import { createCandidateValidation, extractCandidateApplicationsValidation } from "../../validations/Candidate";
import { validationMiddleware } from "../middlewares/validation.middleware";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import { CreateCandidate } from "../../domain/use-cases/candidate_use_case/create-candidate";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { CandidateDataSourceImpl } from "../../data/data-sources/postgresql/candidate-data-source";
import { create } from "domain";
import { ActivityLogService } from "../../domain/services/Activity_Logs/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import successCodes from "../../config/success.codes";
import { InterviewProcessEntity } from "../../infrastructure/entities/interview-process-entity";
import { InterviewEntity } from "../../infrastructure/entities/interview-entity";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { GetCandidateAllImpl } from "../../domain/use-cases/candidate_use_case/get-candidate-all";
import { SelectorRepositoryImpl } from "../../data/data-sources/postgresql/selector-data-source";
import { InterviewRepositoryImpl } from "../../data/data-sources/postgresql/interview-data-source";
import { GetCandidateDetailsImpl } from "../../domain/use-cases/candidate_use_case/get-candidate-details";
import { ApplicationRepositoryImpl } from "../../data/data-sources/postgresql/application-data-source";
import { ShortlistCandidate } from "../../domain/use-cases/candidate_use_case/shortlist-candidate";
import { GetCandidateInterviewDetails } from "../../domain/use-cases/candidate_use_case/get-interview-details";
import { GetInterviewProcess, GetInterviewProcessesForScheduling } from "../../domain/use-cases/candidate_use_case/get-interview-process";
import { GetFullCandidateDetailsImpl } from "../../domain/use-cases/candidate_use_case/get-full-candidate-details";
import { ApproveCandidate} from "../../domain/use-cases/candidate_use_case/approve-candidate";
import { constrainedMemory } from "process";
import { CandidateEmailService } from "../../domain/services/Email/candidate-email-service";
import { NodemailerEmailProvider } from "../../infrastructure/services/nodemailer-email-provider";
import { RecruitCandidate } from "../../domain/use-cases/candidate_use_case/recruit-candidate";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";
import { DropCandidate } from "../../domain/use-cases/candidate_use_case/drop-candidate";
import { MoveCandidateToInterviewDone } from "../../domain/use-cases/candidate_use_case/move-candidate";

export default function CandidateRouter() {
    const CandidateRouter = express.Router();

    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Candidate injection
    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
    const interviewRepository = AppDataSource.getRepository(InterviewEntity);
    const applicationRepository = AppDataSource.getRepository(ApplicationEntity);
    const CandidateDataSource = new CandidateDataSourceImpl(candidateRepository, interviewProcessRepository, interviewRepository, applicationRepository);

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    // Selector injection
    const selectorRepositoryImpl = new SelectorRepositoryImpl();

    // Interview Injection
    const interviewerRepositoryImpl = new InterviewRepositoryImpl();
    // Application injection
    const applicationRepositoryImpl = new ApplicationRepositoryImpl();
    // Candidate email service
    const emailProvider = new NodemailerEmailProvider();
    const candidateEmailService = new CandidateEmailService(emailProvider);

    const createCandidateUseCase = new CreateCandidate(CandidateDataSource, activityLogService);
    const getCandidateAllImpl = new GetCandidateAllImpl(CandidateDataSource, userRepositoryImpl, selectorRepositoryImpl, interviewerRepositoryImpl);
    const getCandidateDetails = new GetCandidateDetailsImpl(CandidateDataSource);
    const shortlistCandidateUseCase = new ShortlistCandidate(CandidateDataSource, applicationRepositoryImpl);
    const getCandidateInterviewDetails = new GetCandidateInterviewDetails(applicationRepositoryImpl);
    const getInterviewProcessesForScheduling = new GetInterviewProcessesForScheduling(CandidateDataSource);
    const getFullCandidateDetails = new GetFullCandidateDetailsImpl(CandidateDataSource, applicationRepositoryImpl);
    const approveCandidateUseCase = new ApproveCandidate(CandidateDataSource, applicationRepositoryImpl, userRepositoryImpl, activityLogService);
    const recruitCandidateUseCase = new RecruitCandidate(CandidateDataSource, applicationRepositoryImpl, userRepositoryImpl, activityLogService, candidateEmailService);
    const dropCandidateUseCase = new DropCandidate(CandidateDataSource, applicationRepositoryImpl);
    const moveCandidateToInterviewDoneUseCase = new MoveCandidateToInterviewDone(CandidateDataSource, applicationRepositoryImpl);

    // Create a new candidate
    CandidateRouter.post(
        "/",
        validationMiddleware(createCandidateValidation),
        async (req: Request, res: Response) => {
            try {
                const candidate = await createCandidateUseCase.execute(req.body);

                res.status(SuccessHttpStatusCode.CREATED).json({
                    data: candidate,
                    message: "Candidate created successfully",
                    success: true,
                });
            } catch (error) {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    message: (error as Error).message,
                    success: false,
                });
            }
    });

    // Get the interview process details for a vacancy
    CandidateRouter.get('/interview-process/:vacancy_id', async (req: Request, res: Response) => {
        const vacancy_id = parseInt(req.params.vacancy_id);
        try {
            const interviewProcess = await CandidateDataSource.getInterviewProcess(vacancy_id);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: interviewProcess,
            });
        } catch (error) {
            console.error('Error fetching interview process:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // The main API for getting the candidate details
    CandidateRouter.post('/all', async (req: Request, res: Response) => {
        try {
            const vacancy_id = parseInt(req.body.vacancy_id);
            const userId = parseInt(req.body.userId);
            const candidateAll = await getCandidateAllImpl.execute(vacancy_id, userId);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: candidateAll,
            });
        } catch (error) {
            console.error('Error fetching interview process:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    CandidateRouter.get('/details/:application_id', async (req: Request, res: Response) => {
        try {
            const application_id = parseInt(req.params.application_id);
            const candidateDetails = await getCandidateDetails.execute(application_id);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: candidateDetails,
            });
        } catch (error) {
            console.error('Error fetching candidate details:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // API for rejecting the candidate
    CandidateRouter.put('/notShortlisted/:application_id', async (req: Request, res: Response) => {
        try {
            const application_id = parseInt(req.params.application_id);
            const status = process.env.REJECTED_STATUS || "Rejected";
            const result = await shortlistCandidateUseCase.execute(application_id, status);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: result,
                message: "Candidate marked as not shortlisted successfully"
            });
        } catch (error) {
            console.error('Error marking candidate as not shortlisted:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // API for shortlisting the candidate
    CandidateRouter.put('/shortlisted/:application_id', async (req: Request, res: Response) => {
        try {   
            const application_id = parseInt(req.params.application_id);
            const status = process.env.SELECTED_STATUS || "Selected";
            const result = await shortlistCandidateUseCase.execute(application_id, status);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: result,
                message: "Candidate marked as selected successfully"
            });
        } catch (error) {
            console.error('Error marking candidate as selected:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Get the candidate interview details to schedule interview
    CandidateRouter.get('/schedule/:application_id', async (req: Request, res: Response) => {
        try {
            const application_id = parseInt(req.params.application_id);
            const schedule = await getCandidateInterviewDetails.execute(application_id);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: schedule,
            });
        } catch (error) {
            console.error('Error fetching candidate details to schedule:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // GET: All interview processes for scheduling interviews
    CandidateRouter.post('/interview-processes', async (req: Request, res: Response) => {
        try {
            const vacancy_id = parseInt(req.body.vacancy_id);
            const application_id = parseInt(req.body.application_id);
            const interviewProcesses = await getInterviewProcessesForScheduling.execute(vacancy_id, application_id);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: interviewProcesses,
            });
        } catch (error) {
            console.error('Error fetching interview processes:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Full detailed Candidate details API can be added here
    CandidateRouter.get('/full-details/:application_id', async (req: Request, res: Response) => {
        try {
            const application_id = parseInt(req.params.application_id);
            const candidateDetails = await getFullCandidateDetails.execute(application_id);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: candidateDetails,
            });
        } catch (error) {
            console.error('Error fetching full candidate details:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Approve candidate using department head and hr
    CandidateRouter.put('/approve', async (req: Request, res: Response) => {
        try {
            const result = await approveCandidateUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: result,
                message: "Candidate approved successfully"
            });
        } catch (error) {
            console.error('Error approving candidate:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Approve candidate using department head and hr
    CandidateRouter.post('/approval', async (req: Request, res: Response) => {
        try {
            const result = await approveCandidateUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: result,
                message: "Candidate approved successfully"
            });
        } catch (error) {
            console.error('Error approving candidate:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Recruit the candidate 
    CandidateRouter.put('/recruit', async (req: Request, res: Response) => {
        try {
            // get the body parameters
            const result = await recruitCandidateUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: result,
                message: "Candidate recruited successfully"
            });
        } catch (error) {
            console.error('Error recruiting candidate:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Drop Candidate
    CandidateRouter.post('/drop', async (req: Request, res: Response) => {
        try {
            const result = await dropCandidateUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: result,
                message: "Candidate dropped successfully"
            });
        } catch (error) {
            console.error('Error dropping candidate:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Move Candidate to Interview Done
    CandidateRouter.post('/move-candidate', async (req: Request, res: Response) => {
        try {
            const result = await moveCandidateToInterviewDoneUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: result,
                message: "Candidate moved to Interview Done successfully"
            });
        } catch (error) {
            console.error('Error moving candidate to Interview Done:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    return CandidateRouter;
}