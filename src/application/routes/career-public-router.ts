import express from "express";
import { Request, Response } from "express";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { VacancyEntity } from "../../infrastructure/entities/vacancy-entity";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";
import { SelectorEntity } from "../../infrastructure/entities/selectors-entity";

import {
  CandidatePublicDataSourceImpl,
  VacancyPublicDataSourceImpl,
  CareerPageDataSourceImpl,
} from "../../data/data-sources/postgresql/career-page-data-source";

import { CareerPageRepositoryImpl } from "../../domain/repositories/career-page-repository";
import { SignUpCandidate } from "../../domain/use-cases/career-page/signUpCandidateUseCase";
import { LoginCandidate } from "../../domain/use-cases/career-page/login-candidate";
import { GetActiveVacancies } from "../../domain/use-cases/career-page/get-active-vacancies";
import { SubmitApplication } from "../../domain/use-cases/career-page/submit-application";
import { GetCandidateApplications } from "../../domain/use-cases/career-page/get-candidate-applications";

import { uploadCareerFiles } from "../../infrastructure/services/multer-career";
import { verifyCandidateJWT, CareerAuthRequest } from "../middlewares/career-page/jwt-auth.middleware";
import { careerRateLimit } from "../middlewares/career-page/rate-limit-career.middleware";
import { validationMiddleware } from "../middlewares/validation.middleware";
import {
  publicCandidateSignInValidation,
  publicCandidateSignupValidation,
  publicApplicationValidation,
} from "../../validations/CareerPage";
import { candidateCVs } from "../../infrastructure/services/multer_PDF";
import { error } from "console";
import { CleanupService, CVExtractionService } from "../../domain/use-cases/AI_use_case/extract_cv_pdf";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { extractCandidateApplicationsValidation } from "../../validations/Candidate";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import { CreateApplicationRequest } from "../../domain/models/applications";
import { SaveApplicationWithExtractedDataUseCase } from "../../domain/use-cases/application_use_cases/save-application-with-extracted-data";
import { JobProfileRepositoryImpl } from "../../data/data-sources/postgresql/job-profile-data-source";
import { AIScoringServiceImpl } from "../../domain/use-cases/AI_use_case/ai_score_candidate";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { ActivityLogService } from "../../domain/services/Activity_Logs/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { ApplicationRepositoryImpl } from "../../data/data-sources/postgresql/application-data-source";
import { CandidateDataSourceImpl } from "../../data/data-sources/postgresql/candidate-data-source";
import { InterviewProcessEntity } from "../../infrastructure/entities/interview-process-entity";
import { InterviewEntity } from "../../infrastructure/entities/interview-entity";

export default function CareerPageRouter() {
    const router = express.Router();

    // Get repository instances
    // Dependency Injection Pattern
    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const vacancyRepository = AppDataSource.getRepository(VacancyEntity);
    const applicationRepository = AppDataSource.getRepository(ApplicationEntity);
    const selectorRepository = AppDataSource.getRepository(SelectorEntity);

    // Data sources
    const candidatePublicDataSource = new CandidatePublicDataSourceImpl(candidateRepository);
    const vacancyPublicDataSource = new VacancyPublicDataSourceImpl(vacancyRepository);
    const careerPageDataSource = new CareerPageDataSourceImpl(
      candidateRepository,
      vacancyRepository,
      applicationRepository,
      selectorRepository
    );

    // Repository implementations
    const candidateVacancyRepository = new CareerPageRepositoryImpl(
      candidatePublicDataSource,
      vacancyPublicDataSource
    );
    const fullCareerRepository = new CareerPageRepositoryImpl(
      undefined,
      undefined,
      careerPageDataSource
    );

    const cleanupFiles = new CleanupService();
    const CVExtraction = new CVExtractionService();

    const jobProfileRepository = new JobProfileRepositoryImpl();

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Use cases
    const signUpCandidateUseCase = new SignUpCandidate(
      candidateVacancyRepository,
      process.env.JWT_SECRET_PUBLIC || "career-secret",
      process.env.JWT_EXPIRS_IN_PUBLIC || "1d"
    );
    const loginCandidateUseCase = new LoginCandidate(
      candidateVacancyRepository,
      process.env.JWT_SECRET_PUBLIC || "career-secret",
      process.env.JWT_EXPIRS_IN_PUBLIC || "1d"
    );
    const getActiveVacanciesUseCase = new GetActiveVacancies(candidateVacancyRepository);
    const submitApplicationUseCase = new SubmitApplication(fullCareerRepository);
    const getCandidateApplicationsUseCase = new GetCandidateApplications(fullCareerRepository);

    const AI_BASE_URL = process.env.AI_BASE_URL || 'http://localhost:8001';
    const AIScoringService = new AIScoringServiceImpl(AI_BASE_URL, jobProfileRepository); 

    const applicationDatasource = new ApplicationRepositoryImpl();

    const candidateDatasource = new CandidateDataSourceImpl(
      candidateRepository,
      AppDataSource.getRepository(InterviewProcessEntity),
      AppDataSource.getRepository(InterviewEntity),
      applicationRepository
    );

    const saveApplicationWithExtractedDataUseCase = new SaveApplicationWithExtractedDataUseCase(
        applicationDatasource,
        jobProfileRepository,
        userRepositoryImpl,
        activityLogService,
        candidateDatasource,
        AIScoringService,
    );

    // POST /api/career/candidates/signup - Register a new candidate
    router.post(
      "/candidates/signup",
      careerRateLimit,
      validationMiddleware(publicCandidateSignupValidation),
      async (req: Request, res: Response) => {
        try {

          console.log('Signup request body:', req.body);
          console.log('Repository instance:', candidateVacancyRepository);

          const { name, email, phone_number, password } = req.body;
          console.log('Extracted data:', { name, email, phone_number, hasPassword: !!password });
    
          const result = await signUpCandidateUseCase.execute({
            name,
            email,
            phone_number,
            password,
          });

          res.status(201).json({
            success: true,
            message: "Candidate registered successfully.",
            data: result,
          });
        } catch (error: any) {
          console.error("Signup Error:", error);
          res.status(400).json({
            success: false,
            message: error.message || "Signup failed",
          });
        }
      }
    );

    // POST /api/career/candidates/login - Authenticate a candidate
    router.post(
      "/candidates/login",
      careerRateLimit,
      validationMiddleware(publicCandidateSignInValidation),
      async (req: Request, res: Response) => {
        try {
          const { email, password } = req.body;
          const result = await loginCandidateUseCase.execute(email, password);

          res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
          });
        } catch (error: any) {
          console.error("Login Error:", error);
          res.status(401).json({
            success: false,
            message: error.message || "Invalid credentials",
          });
        }
      }
    );

    // GET /api/career/vacancies - Get all active vacancies
    router.get("/vacancies", careerRateLimit, async (req: Request, res: Response) => {
      try {
        const vacancies = await getActiveVacanciesUseCase.execute();

        res.status(200).json({
          success: true,
          message: "Vacancies retrieved successfully",
          count: vacancies.length,
          data: vacancies,
        });
      } catch (error: any) {
        console.error("Vacancy Fetch Error:", error);
        res.status(500).json({
          success: false,
          message: error.message || "Failed to fetch vacancies",
        });
      }
    });

    // POST /api/career/applications/submit - Submit a job application
    router.post(
      "/applications/submit",
      careerRateLimit,
      verifyCandidateJWT,
      candidateCVs.array('cvs', 20),
      async (req: CareerAuthRequest, res: Response) => {
        try {
          const uploadedFiles = req.files as Express.Multer.File[];
          // Validate request body
          console.log('Request Body:', req.body);
          const { error, value } = extractCandidateApplicationsValidation.validate(req.body);
          
          if (error) {
              if (uploadedFiles && uploadedFiles.length > 0) {
                  cleanupFiles.cleanupFiles(uploadedFiles);
              }
              return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                  message: error.details[0].message,
                  success: false,
              });
          }

          // Check if files were uploaded
          if (!uploadedFiles || uploadedFiles.length === 0) {
              return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                  message: 'No CV files uploaded. Please upload at least one CV file.',
                  success: false,
              });
          }

          console.log(`Received ${uploadedFiles.length} CV file(s) for extraction`);

          const { job_profile_id } = value;

          // Send files to AI service for extraction
          const extractionResult = await CVExtraction.execute(job_profile_id, uploadedFiles);

          const results = [];
          for (const extraction of extractionResult) {
            // Extract personal info from AI response
            const extractionData = extraction as any;
            const personalInfo = extractionData.PersonalInfo || {};
            
            const applicationRequest: CreateApplicationRequest = {
              name: personalInfo.full_name || '',
              email: personalInfo.email || '',
              phone_number: personalInfo.phone || '',
              job_profile_id: job_profile_id,
              extractedData: extraction,  
              performedByUserId: req.body.performedByUserId,
            };

            console.log('Processing application for:', applicationRequest);
            
            // Process each application individually
            const result = await saveApplicationWithExtractedDataUseCase.execute(applicationRequest);
            results.push(result);
          }

          // NEW: Return storage keys along with extraction results
          res.status(SuccessHttpStatusCode.OK).json({
              data: {
                  applications: results,
                  extractions: extractionResult
              },
              message: `Successfully extracted and saved ${uploadedFiles.length} candidate application(s)`,
              success: true
          });
        } catch (error: any) {
          console.error("Submit Application Error:", error);
          res.status(400).json({
            success: false,
            message: error.message || "Failed to submit application.",
          });
        }
      }
    );

    // GET /api/career/applications/track - Get candidate's applications
    router.get(
      "/applications/track",
      verifyCandidateJWT,
      async (req: CareerAuthRequest, res: Response) => {
        try {
          // Verify candidate authentication
          if (!req.candidateUser) {
            return res.status(403).json({
              success: false,
              message: "Unauthorized access",
            });
          }

          const candidate_id = req.candidateUser.candidate_id;

          // Retrieve candidate applications
          const applications = await getCandidateApplicationsUseCase.execute(candidate_id);

          res.status(200).json({
            success: true,
            message: "Candidate applications retrieved successfully.",
            count: applications.length,
            data: applications,
          });
        } catch (error: any) {
          console.error("Error fetching candidate applications:", error);
          res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch applications.",
          });
        }
      }
    );

    return router;
}