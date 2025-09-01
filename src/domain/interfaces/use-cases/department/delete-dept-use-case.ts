export interface DeleteDepartmentUseCase {
    execute(department_id: number): Promise<boolean>;
}