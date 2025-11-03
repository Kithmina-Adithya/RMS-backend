import { User, CreateUserRequest, UpdateUserRequest } from "../../models/user";

export interface UserRepository {
  create(user: CreateUserRequest): Promise<User>;
  findAll(): Promise<User[]>;
  findById(id: number): Promise<User | null>;
  findByJobProfileId(jobProfileId: number): Promise<User[]>;
  delete(id: number): Promise<boolean>;
  update(id: number, userData: UpdateUserRequest): Promise<User | null>;
  existsById(id: number): Promise<boolean>;
  existsByEmail(email: string): Promise<boolean>;
  updatePassword(id: number, newPassword: string): Promise<boolean>;
  findUserById(id: number): Promise<User | null>; // with password
  updateProfilePicture(id: number, profilePictureUrl: string | null): Promise<boolean>;
}