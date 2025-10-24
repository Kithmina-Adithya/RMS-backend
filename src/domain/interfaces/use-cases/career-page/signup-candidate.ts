import { Candidate } from "../../../models/candidate";

export interface SignUpCandidateUseCase {
  execute(input: {
    name: string;
    email: string;
    phone_number?: string;
    password: string;
  }): Promise<{ candidate: Candidate; token: string; expiresIn: string }>;
}
