import { Candidate, MoveCandidateDetails } from "../../models/candidate";
import { MoveCandidateUseCase } from "../../interfaces/use-cases/candidate/move-candidate-use-case";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorTypes } from "../../../config/error.types";
import { ErrorCodes } from "../../../config/error.codes";

export class MoveCandidateToInterviewDone implements MoveCandidateUseCase {
    candidateRepository: CandidateRepository;
    applicationRepository: ApplicationRepository;

    constructor(candidateRepository: CandidateRepository, applicationRepository: ApplicationRepository) {
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;
    }

    async execute(moveCandidateData: MoveCandidateDetails): Promise<Candidate> {
        // Basic validation
        if (!moveCandidateData.application_id || !moveCandidateData.performedByUserId) {
            throw new BadRequestError(
                ErrorCodes.E20,
                "Application ID and Performed By User ID are required",
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the application exists
        const applicationExists = await this.applicationRepository.findById(moveCandidateData.application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Application does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        // check if the applications in status =  Interview_processing
        const validStatuses = [process.env.INTERVIEW_PROCESSING_STATUS];
        if (!validStatuses.includes(applicationExists.application_status)) {
            throw new BadRequestError(
                ErrorCodes.E22,
                `Application status must be 'Interview_processing' to move candidate to 'Interview Done'`,
                true,
                ErrorTypes.DATA
            );
        }

        // find the interview details for the application
        const interviewDetails = await this.applicationRepository.getInterviewDetails(moveCandidateData.application_id);
        if (!interviewDetails || interviewDetails.length === 0) {
            throw new BadRequestError(
                ErrorCodes.E23,
                "No interview details found for the application",
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the interview is in a valid state to move to 'Interview Done' (status = 'Done')
        const interviewDone = interviewDetails.find(interview => interview.interview_status === process.env.INTERVIEW_COMPLETED_STATUS);
        if (!interviewDone) {
            throw new BadRequestError(
                ErrorCodes.E24,
                "No interview with status 'Done' found for the application",
                true,
                ErrorTypes.DATA
            );
        }

        // Proceed to move the candidate to Interview Done
        const movedCandidate = await this.candidateRepository.moveCandidateToInterviewDone(moveCandidateData);
        return movedCandidate;
    }
}