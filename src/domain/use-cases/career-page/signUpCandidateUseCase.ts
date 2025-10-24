import bcrypt from "bcryptjs";
import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { SignUpCandidateUseCase } from "../../interfaces/use-cases/career-page/signup-candidate";
import { CareerPageRepository } from "../../interfaces/repositories/career-page-repository";
import { Candidate } from "../../models/candidate";

export class SignUpCandidate implements SignUpCandidateUseCase {
  constructor(
    private readonly repo: CareerPageRepository,
    private readonly jwtSecret: Secret,
    private readonly jwtExpiry: string = "1d"
  ) {}

  async execute(input: {
    name: string;
    email: string;
    phone_number?: string;
    password: string;
  }): Promise<{ candidate: Candidate; token: string; expiresIn: string }> {
    const existsByEmail = await this.repo.findCandidateByEmail(input.email);
    if (existsByEmail) throw new Error("Email already registered");

    if (input.phone_number) {
      const existsByPhone = await this.repo.findCandidateByPhone(input.phone_number);
      if (existsByPhone) throw new Error("Phone number already registered");
    }

    const hash = await bcrypt.hash(input.password, 10);
    const candidate = await this.repo.createCandidateWithPassword({
      name: input.name,
      email: input.email,
      phone_number: input.phone_number,
      password_hash: hash,
      status: "Active",
    });

    const token = jwt.sign(
      { candidate_id: candidate.candidate_id, email: candidate.email, role: "candidate" },
      this.jwtSecret,
      { expiresIn: this.jwtExpiry } as SignOptions
    );

    // strip sensitive fields if present
    const safe: any = { ...candidate };
    delete safe.password;

    return { candidate: safe, token, expiresIn: this.jwtExpiry };
  }
}
