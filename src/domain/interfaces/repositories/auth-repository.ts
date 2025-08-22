import { User } from "../../models/user";
import { LoginRequest } from "../../models/auth";

export interface AuthRepository {
    findUserByEmail(email: string): Promise<User | null>;
    validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
}