"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateDepartment = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class CreateDepartment {
    constructor(departmentRepository, activityLogService, userRepository, departmentEmailService) {
        this.departmentRepository = departmentRepository;
        this.activityLogService = activityLogService;
        this.userRepository = userRepository;
        this.departmentEmailService = departmentEmailService;
    }
    execute(deptData) {
        return __awaiter(this, void 0, void 0, function* () {
            // basic validations
            if (!deptData.department_name) {
                throw new Error("Department name is required");
            }
            // find any exiting department in the database
            const existingDept = yield this.departmentRepository.findByName(deptData.department_name);
            if (existingDept) {
                throw new Error("Department with this name already exists");
            }
            // if the department head is being assigned, ensure the head is not already heading another department
            if (deptData.department_head_id) {
                const existingDeptWithHead = yield this.departmentRepository.findByDepartmentHeadId(deptData.department_head_id);
                if (existingDeptWithHead) {
                    throw new Error("Department head is already heading another department");
                }
            }
            // Send the email for the user assigned as the department head
            if (deptData.department_head_id) {
                try {
                    const headUser = yield this.userRepository.findById(deptData.department_head_id);
                    if (headUser) {
                        yield this.departmentEmailService.sendDepartmentHeadAssignmentEmail(headUser.email, deptData.department_name);
                    }
                }
                catch (emailError) {
                    console.error('Error sending assignment email:', emailError);
                }
            }
            // activity logs
            // add the details with the department name for the details argument
            yield this.activityLogService.logActivity(deptData.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DEPARTMENT_CREATED, `Created this department: ${deptData.department_name}`);
            return this.departmentRepository.create(deptData);
        });
    }
}
exports.CreateDepartment = CreateDepartment;
