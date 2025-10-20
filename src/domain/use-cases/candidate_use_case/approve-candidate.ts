import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { ShortlistCandidateUseCase } from "../../interfaces/use-cases/candidate/shortlist-candidate-use-case";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ApproveCanidateDetails } from "../../models/candidate";
import { ApproveCandidateUseCase } from "../../interfaces/use-cases/candidate/approve-candidate-use-case";

export class ApproveCandidate implements ApproveCandidateUseCase {
    candidateRepository: CandidateRepository;
    applicationRepository: ApplicationRepository;
    userRepository: UserRepository;

    constructor(candidateRepository: CandidateRepository, applicationRepository: ApplicationRepository, userRepository: UserRepository) {
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    async execute(ApproveData: ApproveCanidateDetails): Promise<boolean> {
        // Basic validation
        if (!ApproveData.application_id || !ApproveData.userId || !ApproveData.Status) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Application ID, User ID and Status are required",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the application exists
        const applicationExists = await this.applicationRepository.findById(ApproveData.application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Application does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the user is department head or HR
        const userDetails = await this.userRepository.findById(ApproveData.userId);
        if (userDetails?.role_id !== process.env.DEPARTMENT_HEAD_ID && userDetails?.role_id !== process.env.HR_USER_ID) {
            throw new BadRequestError(
                ErrorCodes.E14,
                "User is not authorized to approve candidates",
                true,
                ErrorTypes.SYSTEM
            );
        }

        if (userDetails?.role_id === process.env.DEPARTMENT_HEAD_ID) {
            // Department head approval logic

        } else if (userDetails?.role_id === process.env.HR_USER_ID) {
            // HR approval logic
        }
        // If all checks pass, approve the candidate
        return true;
    }
}