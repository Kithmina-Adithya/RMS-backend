import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { Candidate, DropCandidateDetails } from "../../models/candidate";
import { DropCandidateUseCase } from "../../interfaces/use-cases/candidate/drop-candidate-use-case";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";

export class DropCandidate implements DropCandidateUseCase {
    candidateRepository: CandidateRepository;
    applicationRepository: ApplicationRepository;

    constructor(candidateRepository: CandidateRepository, applicationRepository: ApplicationRepository) {
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;
    }

    async execute(dropCandidateData: DropCandidateDetails): Promise<Candidate> {
        // Basic validation
        if (!dropCandidateData.application_id || !dropCandidateData.performedByUserId) {
            throw new BadRequestError(
                ErrorCodes.E20,
                "Application ID and Performed By User ID are required",
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the application exists
        const applicationExists = await this.applicationRepository.findById(dropCandidateData.application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Application does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the applications in status =  Selected, Approved, Interview_processing
        const validStatuses = [process.env.SELECTED_STATUS, process.env.INTERVIEW_PROCESSING_STATUS, process.env.APPROVED_STATUS];
        if (!validStatuses.includes(applicationExists.application_status)) {
            throw new BadRequestError(
                ErrorCodes.E21,
                `Application status must be one of the following to drop candidate: ${validStatuses.join(", ")}`,
                true,
                ErrorTypes.DATA
            );
        }

        // Proceed to drop the candidate
        const droppedCandidate = await this.candidateRepository.dropCandidate(dropCandidateData);
        return droppedCandidate;
    }
}