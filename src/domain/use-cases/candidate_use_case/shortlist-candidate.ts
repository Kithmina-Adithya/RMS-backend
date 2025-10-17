import { ShortlistCandidateUseCase } from "../../interfaces/use-cases/candidate/shortlist-candidate-use-case";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";

export class ShortlistCandidate implements ShortlistCandidateUseCase {
    candidateRepository: CandidateRepository;
    applicationRepository: ApplicationRepository;

    constructor(candidateRepository: CandidateRepository, applicationRepository: ApplicationRepository) {
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;
    }

    async execute(application_id: number, status: string): Promise<boolean> {
        // Basic validation
        if (!application_id) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Application ID is required",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the application exists
        const applicationExists = await this.applicationRepository.findById(application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Application does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // Check the application status is "Pending"
        if (applicationExists.application_status !== process.env.PENDING_STATUS) {
            throw new BadRequestError(  
                ErrorCodes.E27,
                "Only applications with 'Pending' status can be shortlisted or rejected",
                true,
                ErrorTypes.DATA
            );
        }

        // Update the application status to shortlisted or rejected based on the status parameter
        const result = await this.applicationRepository.updateStatus(application_id, status);
        return result;
    }
}