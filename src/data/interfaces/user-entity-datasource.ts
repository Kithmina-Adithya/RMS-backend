import { User, CreateUserRequest, UpdateUserRequest } from "../../domain/models/user";

export interface UserDataSource {
    create(user: CreateUserRequest): Promise<User>;
    getAll(): Promise<User[]>;
    getOne(id: number): Promise<User | null>;
    deleteOne(id: number): Promise<boolean>;
    updateOne(id: number, userData: UpdateUserRequest): Promise<User | null>;
    existsById(id: number): Promise<boolean>; 
}