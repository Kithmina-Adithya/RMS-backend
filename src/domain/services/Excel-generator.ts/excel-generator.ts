import ExcelJS from 'exceljs';
import { AllUsersReportData, DepartmentHeadsReportData, HRUsersReportData, UserActivityReportData } from "../../models/reports-and-analysis";
import { Response } from "express";

export class ExcelGenerator {
    static async generateAllUsersReport(data: AllUsersReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('All Users');

        // Add headers
        worksheet.columns = [
        { header: 'User ID', key: 'id', width: 10 },
        { header: 'Name', key: 'name', width: 25 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Role', key: 'role', width: 20 },
        { header: 'Department', key: 'department', width: 20 },
        { header: 'Job Profile', key: 'jobProfile', width: 30 },
        { header: 'Active', key: 'isActive', width: 10 },
        { header: 'Created At', key: 'createdAt', width: 20 }
        ];

        // Style headers
        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' }
        };

        // Add data
        data.forEach(user => {
        worksheet.addRow({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            jobProfile: user.jobProfile,
            isActive: user.isActive ? 'Yes' : 'No',
            createdAt: user.createdAt.toISOString().split('T')[0]
        });
        });

        await this.sendExcelResponse(workbook, res, 'all-users-report');
    }

    static async generateHRUsersReport(data: HRUsersReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('HR Users');

        worksheet.columns = [
        { header: 'User ID', key: 'id', width: 10 },
        { header: 'Name', key: 'name', width: 25 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Access Level', key: 'accessLevel', width: 25 },
        { header: 'Active', key: 'isActive', width: 10 },
        { header: 'Created At', key: 'createdAt', width: 20 }
        ];

        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF70AD47' }
        };

        data.forEach(user => {
        worksheet.addRow({
            id: user.id,
            name: user.name,
            email: user.email,
            accessLevel: user.accessLevel,
            isActive: user.isActive ? 'Yes' : 'No',
            createdAt: user.createdAt.toISOString().split('T')[0]
        });
        });

        await this.sendExcelResponse(workbook, res, 'hr-users-report');
    }

    static async generateDepartmentHeadsReport(data: DepartmentHeadsReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Department Heads');

        worksheet.columns = [
        { header: 'User ID', key: 'id', width: 10 },
        { header: 'Name', key: 'name', width: 25 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Department', key: 'department', width: 25 },
        { header: 'Job Profile', key: 'jobProfile', width: 30 },
        { header: 'Appointed On', key: 'createdAt', width: 20 }
        ];

        worksheet.getRow(1).font = { bold: true, color: { argb: 'FF000000' } };
        worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFC000' }
        };

        data.forEach(head => {
        worksheet.addRow({
            id: head.id,
            name: head.name,
            email: head.email,
            department: head.department,
            jobProfile: head.jobProfile,
            createdAt: head.createdAt.toISOString().split('T')[0]
        });
        });

        await this.sendExcelResponse(workbook, res, 'department-heads-report');
    }

    static async generateUserActivityReport(data: UserActivityReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('User Activity');

        worksheet.columns = [
        { header: 'User ID', key: 'userId', width: 10 },
        { header: 'Name', key: 'userName', width: 25 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Last Login', key: 'lastLogin', width: 20 },
        { header: 'Total Actions', key: 'totalActions', width: 15 },
        { header: 'Recent Actions', key: 'recentActions', width: 50 }
        ];

        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF5B9BD5' }
        };

        data.forEach(activity => {
        worksheet.addRow({
            userId: activity.userId,
            userName: activity.userName,
            email: activity.email,
            lastLogin: activity.lastLogin 
            ? activity.lastLogin.toISOString().split('T')[0] 
            : 'Never',
            totalActions: activity.totalActions,
            recentActions: activity.recentActions.join('; ')
        });
        });

        worksheet.getColumn('recentActions').alignment = { wrapText: true };

        await this.sendExcelResponse(workbook, res, 'user-activity-report');
    }

    private static async sendExcelResponse(workbook: ExcelJS.Workbook, res: Response, filename: string) {
        res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
        'Content-Disposition',
        `attachment; filename=${filename}-${Date.now()}.xlsx`
        );

        await workbook.xlsx.write(res);
        res.end();
    }
}