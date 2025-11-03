import { User, CreateUserRequest, UpdateUserRequest } from "../../domain/models/user";

export interface UserDataSource {
    create(user: CreateUserRequest): Promise<User>;
    getAll(): Promise<User[]>;
    getOne(id: number): Promise<User | null>;
    findByJobProfileId(jobProfileId: number): Promise<User[]>;
    deleteOne(id: number): Promise<boolean>;
    update(id: number, userData: UpdateUserRequest): Promise<User>;
    existsById(id: number): Promise<boolean>; 
    existsByEmail(email: string): Promise<boolean>;
    updatePassword(id: number, newPassword: string): Promise<boolean>;
    findUserById(id: number): Promise<User | null>; // with password
    updateProfilePicture(id: number, profilePictureUrl: string | null): Promise<boolean>;
}