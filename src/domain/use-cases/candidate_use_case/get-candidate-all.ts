import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { GetCandidateAllUseCase } from "../../interfaces/use-cases/candidate/get-all-candidate-use-case";
import { GetCandidateAll } from "../../models/candidate";

export class GetCandidateAllImpl implements GetCandidateAllUseCase {
    candidateRepository: CandidateRepository;
    userRepository: UserRepository;

    constructor(candidateRepository: CandidateRepository, userRepository: UserRepository) {
        this.candidateRepository = candidateRepository;
        this.userRepository = userRepository;
    }

    async execute(vacancy_id: number, userId: number): Promise<GetCandidateAll[]> {
        // basic validation
        if (!vacancy_id || !userId) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Vacancy ID and User ID are required",
                true,
                ErrorTypes.DATA
            );
        }
        
        // Check the user Id exists
        const userExists = await this.userRepository.findById(userId);
        if (!userExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "User does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // if the role name is HR
        if (userExists.role_name === process.env.HR_ROLE_NAME) {
            const candidates = await this.candidateRepository.getAllCandidates(vacancy_id);
            return candidates;
        }

        return [];
    }
}