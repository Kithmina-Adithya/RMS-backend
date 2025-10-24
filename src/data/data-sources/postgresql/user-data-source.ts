import { Repository } from "typeorm";
import { UserEntity } from "../../../infrastructure/entities/user-entity";
import { User, CreateUserRequest, UpdateUserRequest} from "../../../domain/models/user";
import { UserDataSource } from "../../interfaces/user-entity-datasource";
import * as bcrypt from 'bcryptjs';

export class PostgreSQLUserDataSource implements UserDataSource {
  private userRepository: Repository<UserEntity>;

  constructor(userRepository: Repository<UserEntity>) {
    this.userRepository = userRepository;
  }

  async create(userData: CreateUserRequest): Promise<User> {
    // Check if user ID already exists
    const existingUser = await this.userRepository.findOne({ 
      where: { id: userData.id } 
    });
    
    if (existingUser) {
      throw new Error(`User with ID ${userData.id} already exists`);
    }

    // Hash password before saving
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    const userEntity = this.userRepository.create({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      profile_picture_url: userData.profile_picture_url,
      job_profile_id: userData.job_profile_id,
      is_active: userData.is_active ?? true,
      role_id: userData.role_id,
    });

    const savedUser = await this.userRepository.save(userEntity);

    // Add email notification

    // Fetch the created user with relations to get role, job profile, and department names
    const userWithRelations = await this.userRepository.findOne({
      where: { id: savedUser.id },
      relations: ["role", "jobProfile", "jobProfile.department"]
    });
    
    return {
      id: savedUser.id,
      name: savedUser.name,
      email: savedUser.email,
      password: savedUser.password,
      profile_picture_url: savedUser.profile_picture_url,
      job_profile_id: savedUser.job_profile_id,
      job_profile_name: userWithRelations?.jobProfile?.job_profile_title,
      department_id: userWithRelations?.jobProfile?.department?.department_id,
      department_name: userWithRelations?.jobProfile?.department?.department_name,
      is_active: savedUser.is_active,
      role_id: savedUser.role_id,
      role_name: userWithRelations?.role?.role_name,
    };
  }

  async getAll(): Promise<User[]> {
    const users = await this.userRepository.find({
      select: ["id", "name", "email", "profile_picture_url", "is_active", "role_id", "job_profile_id", "createdAt", "updatedAt"],
      relations: ["role", "jobProfile", "jobProfile.department"]
    });

    return users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "", // Don't return password
      profile_picture_url: user.profile_picture_url,
      is_active: user.is_active,
      role_id: user.role_id,
      role_name: user.role?.role_name,
      job_profile_id: user.job_profile_id,
      job_profile_name: user.jobProfile?.job_profile_title,
      department_id: user.jobProfile?.department?.department_id,
      department_name: user.jobProfile?.department?.department_name,
    }));
  }

  async getOne(id: number): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ["id", "name", "email", "profile_picture_url", "is_active", "role_id", "job_profile_id", "createdAt", "updatedAt"],
      relations: ["role", "jobProfile", "jobProfile.department"]
    });

    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      password: "",
      profile_picture_url: user.profile_picture_url,
      is_active: user.is_active,
      role_id: user.role_id,
      role_name: user.role?.role_name,
      job_profile_id: user.job_profile_id,
      job_profile_name: user.jobProfile?.job_profile_title,
      department_id: user.jobProfile?.department?.department_id,
      department_name: user.jobProfile?.department?.department_name,
    };
  }

  // find by Id with password (for authentication)
  async findUserById(id: number): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ["role", "jobProfile", "jobProfile.department"]
    });
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      password: user.password,
      profile_picture_url: user.profile_picture_url,
      is_active: user.is_active,
      role_id: user.role_id,
      role_name: user.role?.role_name,
      job_profile_id: user.job_profile_id,
      job_profile_name: user.jobProfile?.job_profile_title,
      department_id: user.jobProfile?.department?.department_id,
      department_name: user.jobProfile?.department?.department_name,
    };
  }

  async deleteOne(id: number): Promise<boolean> {
    const result = await this.userRepository.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  async update(id: number, userData: UpdateUserRequest): Promise<User> {
    // Check if user exists
    const existingUser = await this.userRepository.findOne({ 
      where: { id } 
    });
    
    if (!existingUser) {
      throw new Error(`User with ID ${id} not found`);
    }

    // Prepare update data
    const updateData: Partial<UserEntity> = {};

    if (userData.name !== undefined) updateData.name = userData.name;
    if (userData.email !== undefined) updateData.email = userData.email;
    if (userData.profile_picture_url !== undefined) updateData.profile_picture_url = userData.profile_picture_url;
    if (userData.is_active !== undefined) updateData.is_active = userData.is_active;
    if (userData.role_id !== undefined) updateData.role_id = userData.role_id;
    if (userData.job_profile_id !== undefined) updateData.job_profile_id = userData.job_profile_id;

    // Hash password if it's being updated
    if (userData.password !== undefined) {
      const saltRounds = 10;
      updateData.password = await bcrypt.hash(userData.password, saltRounds);
    }

    // Update the user
    await this.userRepository.update(id, updateData);

    // Fetch and return the updated user
    const updatedUser = await this.userRepository.findOne({ 
      where: { id },
      relations: ["role", "jobProfile", "jobProfile.department"]
    });

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user with ID ${id}`);
    }

    return {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      password: updatedUser.password,
      profile_picture_url: updatedUser.profile_picture_url,
      is_active: updatedUser.is_active,
      role_id: updatedUser.role_id,
      role_name: updatedUser.role?.role_name,
      job_profile_id: updatedUser.job_profile_id,
      job_profile_name: updatedUser.jobProfile?.job_profile_title,
      department_id: updatedUser.jobProfile?.department?.department_id,
      department_name: updatedUser.jobProfile?.department?.department_name,
    };
  }

  async existsById(id: number): Promise<boolean> {
    const count = await this.userRepository.count({ where: { id } });
    return count > 0;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.userRepository.count({ where: { email } });
    return count > 0;
  }
    
  async updateProfilePicture(id: number, profilePictureUrl: string): Promise<boolean> {
    const result = await this.userRepository.update(id, { 
      profile_picture_url: profilePictureUrl 
    });
    return (result.affected ?? 0) > 0;
  }

  async findByJobProfileId(jobProfileId: number): Promise<User[]> {
    const users = await this.userRepository.find({
      where: { job_profile_id: jobProfileId },
      select: ["id", "name", "email", "is_active", "role_id", "job_profile_id", "createdAt", "updatedAt"],
      relations: ["users"]
    });
    return users;
  }

  // Update the user password
  async updatePassword(id: number, newPassword: string): Promise<boolean> {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    const result = await this.userRepository.update(id, { 
      password: hashedPassword 
    });
    return (result.affected ?? 0) > 0;
  }
}