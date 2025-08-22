import { AuthRepository } from "../interfaces/repositories/auth-repository";
import { AuthDataSource } from "../../data/interfaces/auth-datasource";
import { User } from "../models/user";
import * as bcrypt from 'bcrypt';

export class AuthRepositoryImpl implements AuthRepository {
    constructor (private authDataSource: AuthDataSource) {}

    async findUserByEmail(email: string): Promise<User | null> {
        return await this.authDataSource.findUserByEmail(email);
    }

    async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
}
