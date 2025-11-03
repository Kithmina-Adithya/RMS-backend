import { UserRepository } from "../interfaces/repositories/user-repository";
import { UserDataSource } from '../../data/interfaces/user-entity-datasource';
import { User, CreateUserRequest, UpdateUserRequest } from "../models/user";

export class UserRepositoryImpl implements UserRepository {
  userDataSource: UserDataSource;

  constructor(userDataSource: UserDataSource) {
    this.userDataSource = userDataSource;
  }

  async create(userData: CreateUserRequest): Promise<User> {
    return await this.userDataSource.create(userData);
  }

  async findAll(): Promise<User[]> {
    return await this.userDataSource.getAll();
  }

  async findById(id: number): Promise<User | null> {
    return await this.userDataSource.getOne(id);
  }

  // For fetching user with password
  async findUserById(id: number): Promise<User | null> {
    return await this.userDataSource.findUserById(id);
  }

  async delete(id: number): Promise<boolean> {
    return await this.userDataSource.deleteOne(id);
  }

  async update(id: number, userData: UpdateUserRequest): Promise<User | null> {
    return await this.userDataSource.update(id, userData);
  }

  async existsById(id: number): Promise<boolean> {
    return await this.userDataSource.existsById(id);
  }

  async existsByEmail(email: string): Promise<boolean> {
    return await this.userDataSource.existsByEmail(email);
  }

  async findByJobProfileId(jobProfileId: number): Promise<User[]> {
    return await this.userDataSource.findByJobProfileId(jobProfileId);
  }

  async updatePassword(id: number, newPassword: string): Promise<boolean> {
    return await this.userDataSource.updatePassword(id, newPassword);
  }

  async updateProfilePicture(id: number, profilePictureUrl: string | null): Promise<boolean> {
    return await this.userDataSource.updateProfilePicture(id, profilePictureUrl);
  }
}