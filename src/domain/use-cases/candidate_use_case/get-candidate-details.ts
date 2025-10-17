import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { GetCandidateDetailsUseCase } from "../../interfaces/use-cases/candidate/get-candidate-use-case";
import { ApplicationData } from "../../models/applications";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";

export class GetCandidateDetailsImpl implements GetCandidateDetailsUseCase {
    candidateRepository: CandidateRepository;

    constructor(candidateRepository: CandidateRepository) {
        this.candidateRepository = candidateRepository;
    }

    async execute(application_id: number): Promise<ApplicationData | null> {
        // Basic validation
        if (!application_id) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Application ID is required",
                true,
                ErrorTypes.DATA
            );
        }

        const applicationDetails = await this.candidateRepository.getCandidateDetails(application_id);
        return applicationDetails;
    }
}