import { DataSource } from 'typeorm';
import { AuthDataSource } from '../../interfaces/auth-datasource';
import { User } from '../../../domain/models/user';
import { UserEntity } from '../../../infrastructure/entities/user-entity';

export class AuthDataSourceImpl implements AuthDataSource {
  constructor(private dataSource: DataSource) {}

  async findUserByEmail(email: string): Promise<User | null> {
    const userRepository = this.dataSource.getRepository(UserEntity);
    const userEntity = await userRepository.findOne({
      where: { email },
      relations: ['jobProfile'],
      select: ['id', 'name', 'email', 'profile_picture_url', 'password', 'is_active', 'role_id', 'createdAt', 'updatedAt', 'job_profile_id']
    });

    if (!userEntity) {
      return null;
    }

    return {
      id: userEntity.id,
      name: userEntity.name,
      email: userEntity.email,
      profile_picture_url: userEntity.profile_picture_url,
      password: userEntity.password,
      is_active: userEntity.is_active,
      role_id: userEntity.role_id,
      department_id: userEntity.jobProfile?.department_id,
      job_profile_id: userEntity.job_profile_id,
      createdAt: userEntity.createdAt,
      updatedAt: userEntity.updatedAt
    };
  }
}