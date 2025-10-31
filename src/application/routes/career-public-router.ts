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
      uploadCareerFiles.fields([
        { name: "cv", maxCount: 1 },
        { name: "cover_letter", maxCount: 1 },
      ]),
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
          const { vacancy_id } = req.body;

          // Extract uploaded files
          const files = req.files as { [fieldname: string]: Express.Multer.File[] };
          const cvFile = files?.["cv"]?.[0];
          const coverLetterFile = files?.["cover_letter"]?.[0];

          // Validate required CV file
          if (!cvFile) {
            return res.status(400).json({
              success: false,
              message: "CV file is required to apply for a vacancy.",
            });
          }

          // Build file path for CV
          const CV_PDF_link = `/uploads/career/${cvFile.filename}`;

          // Execute application submission
          const application = await submitApplicationUseCase.execute({
            candidate_id,
            vacancy_id: Number(vacancy_id),
            CV_PDF_link,
          });

          res.status(201).json({
            success: true,
            message: "Application submitted successfully.",
            data: application,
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