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
exports.DepartmentEmailService = void 0;
const department_email_templates_1 = require("../../Templates/Emails/Departments/department-email-templates");
class DepartmentEmailService {
    constructor(emailProvider) {
        this.emailProvider = emailProvider;
    }
    sendDepartmentHeadRemovalEmail(email, departmentName) {
        return __awaiter(this, void 0, void 0, function* () {
            const emailData = {
                to: email,
                subject: `You have been removed as head of ${departmentName}`,
                html: department_email_templates_1.DepartmentEmailTemplates.getDepartmentHeadRemovalEmailTemplate(departmentName),
                text: `You have been removed as the head of the ${departmentName} department. Please contact admin for more details.`
            };
            return this.emailProvider.sendEmail(emailData);
        });
    }
    sendDepartmentHeadAssignmentEmail(email, departmentName) {
        return __awaiter(this, void 0, void 0, function* () {
            const emailData = {
                to: email,
                subject: `You have been assigned as head of ${departmentName}`,
                html: department_email_templates_1.DepartmentEmailTemplates.getDepartmentHeadAssignmentEmailTemplate(departmentName),
                text: `You have been assigned as the head of the ${departmentName} department. Congratulations!`
            };
            return this.emailProvider.sendEmail(emailData);
        });
    }
    sendDepartmentDeactivationEmail(email, departmentName) {
        return __awaiter(this, void 0, void 0, function* () {
            const emailData = {
                to: email,
                subject: `Your department ${departmentName} has been deactivated`,
                html: department_email_templates_1.DepartmentEmailTemplates.getDepartmentDeactivationEmailTemplate(departmentName),
                text: `The ${departmentName} department you head has been deactivated. Please contact admin for more details.`
            };
            return this.emailProvider.sendEmail(emailData);
        });
    }
}
exports.DepartmentEmailService = DepartmentEmailService;
