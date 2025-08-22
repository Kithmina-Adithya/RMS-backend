import { User } from "../../domain/models/user";

export interface AuthDataSource {
    findUserByEmail(email: string): Promise<User | null>;
    // validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
}