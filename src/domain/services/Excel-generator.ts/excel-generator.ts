import ExcelJS from 'exceljs';
import { AllUsersReportData } from "../../models/reports-and-analysis";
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