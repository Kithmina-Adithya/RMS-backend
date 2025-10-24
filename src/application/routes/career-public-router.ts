import express, { Request, Response } from "express";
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

// ✅ Optional: Cloudinary upload service for CVs / Cover letters
import { JobProfilePdfService } from "../../domain/services/PDF_Uploads/job_profile_pdf_upload";

const router = express.Router();

/* ============================================================
   Helper: Build Repository for Career Page
   ============================================================ */
function buildCareerRepo() {
  const candRepo = AppDataSource.getRepository(CandidateEntity);
  const vacRepo = AppDataSource.getRepository(VacancyEntity);

  const candDS = new CandidatePublicDataSourceImpl(candRepo);
  const vacDS = new VacancyPublicDataSourceImpl(vacRepo);

  return new CareerPageRepositoryImpl(candDS, vacDS);
}

/* ============================================================
   Candidate Signup / Login / Vacancies (Same as before)
   ============================================================ */

router.post(
  "/candidates/signup",
  careerRateLimit,
  validationMiddleware(publicCandidateSignupValidation),
  async (req: Request, res: Response) => {
    try {
      const repo = buildCareerRepo();
      const useCase = new SignUpCandidate(
        repo,
        process.env.JWT_SECRET_PUBLIC || "career-secret",
        process.env.JWT_EXPIRS_IN_PUBLIC || "1d"
      );
      const { name, email, phone_number, password } = req.body;
      const result = await useCase.execute({ name, email, phone_number, password });
      res.status(201).json({ success: true, message: "Candidate registered successfully.", data: result });
    } catch (err: any) {
      console.error("Signup Error:", err);
      res.status(400).json({ success: false, message: err.message || "Signup failed" });
    }
  }
);

router.post(
  "/candidates/login",
  careerRateLimit,
  validationMiddleware(publicCandidateSignInValidation),
  async (req: Request, res: Response) => {
    try {
      const repo = buildCareerRepo();
      const useCase = new LoginCandidate(
        repo,
        process.env.JWT_SECRET_PUBLIC || "career-secret",
        process.env.JWT_EXPIRS_IN_PUBLIC || "1d"
      );
      const { email, password } = req.body;
      const result = await useCase.execute(email, password);
      res.status(200).json({ success: true, message: "Login successful", data: result });
    } catch (err: any) {
      console.error("Login Error:", err);
      res.status(401).json({ success: false, message: err.message || "Invalid credentials" });
    }
  }
);

router.get("/vacancies", 
  careerRateLimit,
  async (_req: Request, res: Response) => {
  try {
    const repo = buildCareerRepo();
    const useCase = new GetActiveVacancies(repo);
    const data = await useCase.execute();
    res.status(200).json({ success: true, message: "Vacancies retrieved", count: data.length, data });
  } catch (err: any) {
    console.error("Vacancy Fetch Error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch vacancies" });
  }
});

/* ============================================================
   📨 Submit Application
   ============================================================ */

router.post(
  "/applications/submit",
  careerRateLimit,
  verifyCandidateJWT,
  uploadCareerFiles.fields([
    { name: "cv", maxCount: 1 },
    { name: "cover_letter", maxCount: 1 },
  ]),
  async (req: CareerAuthRequest, res: Response) => {
    console.log("\n🟢 --- [STEP 1] Incoming Application Request ---");
    console.log("Headers:", req.headers);
    console.log("Body:", req.body);
    console.log("Files:", req.files);

    try {
      if (!req.candidateUser) {
        console.error("🚫 Unauthorized access - JWT missing");
        return res.status(403).json({ success: false, message: "Unauthorized access" });
      }

      const candidate_id = req.candidateUser.candidate_id;
      const { vacancy_id } = req.body;

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const cvFile = files?.["cv"]?.[0];
      const coverLetterFile = files?.["cover_letter"]?.[0];

      console.log("\n🟢 --- [STEP 2] Files Extracted ---");
      console.log("CV File:", cvFile?.originalname || "❌ Missing");
      console.log("Cover Letter File:", coverLetterFile?.originalname || "❌ Missing");

      if (!cvFile) {
        console.error("❌ Missing CV file — rejecting request");
        return res.status(400).json({
          success: false,
          message: "CV file is required to apply for a vacancy.",
        });
      }

      const CV_PDF_link = `/uploads/career/${cvFile.filename}`;
      const Cover_Letter_Link = coverLetterFile
        ? `/uploads/career/${coverLetterFile.filename}`
        : null;

      console.log("\n🟢 --- [STEP 3] File Paths Built ---");
      console.log("CV_PDF_link:", CV_PDF_link);
      console.log("Cover_Letter_Link:", Cover_Letter_Link);

      // Now use your data source and repo as before...
      const candidateRepo = AppDataSource.getRepository(CandidateEntity);
      const vacancyRepo = AppDataSource.getRepository(VacancyEntity);
      const applicationRepo = AppDataSource.getRepository(ApplicationEntity);
      const selectorRepo = AppDataSource.getRepository(SelectorEntity);

      const ds = new CareerPageDataSourceImpl(candidateRepo, vacancyRepo, applicationRepo, selectorRepo);
      const repo = new CareerPageRepositoryImpl(undefined, undefined, ds);
      const useCase = new SubmitApplication(repo);

      const application = await useCase.execute({
        candidate_id,
        vacancy_id: Number(vacancy_id),
        CV_PDF_link,
        cover_letter_link: Cover_Letter_Link,
      });

      console.log("\n✅ --- [STEP 4] Application Saved Successfully ---");
      console.log("Saved Application Data:", application);

      return res.status(201).json({
        success: true,
        message: "Application submitted successfully.",
        data: application,
      });
    } catch (error: any) {
      console.error("\n❌ --- [STEP 5] Submit Application Error ---");
      console.error(error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to submit application.",
      });
    }
  }
);


  router.get(
  "/applications/track",
  verifyCandidateJWT,
  async (req: CareerAuthRequest, res: Response) => {
    try {
      if (!req.candidateUser) {
        return res.status(403).json({ success: false, message: "Unauthorized" });
      }

      const candidate_id = req.candidateUser.candidate_id;
      const candidateRepo = AppDataSource.getRepository(CandidateEntity);
      const vacancyRepo = AppDataSource.getRepository(VacancyEntity);
      const applicationRepo = AppDataSource.getRepository(ApplicationEntity);
      const selectorRepo = AppDataSource.getRepository(SelectorEntity);

      const ds = new CareerPageDataSourceImpl(candidateRepo, vacancyRepo, applicationRepo, selectorRepo);
      const repo = new CareerPageRepositoryImpl(undefined, undefined, ds);

      const useCase = new GetCandidateApplications(repo);
      const data = await useCase.execute(candidate_id);

      return res.status(200).json({
        success: true,
        message: "Candidate applications retrieved successfully.",
        count: data.length,
        data,
      });
    } catch (error: any) {
      console.error("❌ Error fetching candidate applications:", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch applications.",
      });
    }
  }
);


export default router;
