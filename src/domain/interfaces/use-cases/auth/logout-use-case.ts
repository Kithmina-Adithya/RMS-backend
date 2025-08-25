export interface LogoutUseCase {
  execute(userId: number): Promise<{ success: boolean; message: string }>;
}