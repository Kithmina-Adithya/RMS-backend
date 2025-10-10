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
exports.InsertAdminJobProfileData1692600000000 = void 0;
class InsertAdminJobProfileData1692600000000 {
    constructor() {
        this.name = 'InsertAdminJobProfileData1692600000000';
    }
    up(queryRunner) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            // Get the department_id for IT department 
            const departmentResult = yield queryRunner.query(`
            SELECT department_id FROM departments WHERE department_name = 'Information Technology' LIMIT 1
        `);
            const department_id = (_a = departmentResult[0]) === null || _a === void 0 ? void 0 : _a.department_id;
            if (!department_id) {
                throw new Error('Information Technology Department not found. Please run the department migration first.');
            }
            // Insert admin job profile
            yield queryRunner.query(`
            INSERT INTO job_profiles (
                job_profile_title,
                department_id,
                skills,
                values,
                knowledge,
                experience,
                created_at,
                updated_at
            ) VALUES (
                'System Administrator',
                $1,
                'System Administration, Database Management, Network Configuration, Security Management, Cloud Infrastructure (AWS/Azure), Linux/Windows Server Management, Docker, Kubernetes, Monitoring & Logging, Backup & Recovery, Scripting (Python/Bash), Infrastructure as Code',
                'Integrity, Accountability, Continuous Learning, Problem-Solving, Attention to Detail, Team Collaboration, Security-First Mindset, Customer Service Orientation',
                'IT Infrastructure, Database Systems (PostgreSQL, MySQL), Operating Systems (Linux, Windows), Virtualization Technologies, Cloud Platforms, Security Protocols, Network Protocols, System Monitoring Tools, Backup Solutions, Compliance Standards (ISO 27001, SOC 2)',
                '5+ years in system administration, 3+ years with cloud platforms, Experience with enterprise-level infrastructure, Database administration experience, Security incident response experience, Project management experience preferred',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            )
        `, [department_id]);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Remove the inserted job profiles
            yield queryRunner.query(`
            DELETE FROM job_profiles 
            WHERE job_profile_title IN ('System Administrator')
            AND department_id IN (
                SELECT department_id FROM departments WHERE department_name = 'Information Technology'
            )
        `);
        });
    }
}
exports.InsertAdminJobProfileData1692600000000 = InsertAdminJobProfileData1692600000000;
