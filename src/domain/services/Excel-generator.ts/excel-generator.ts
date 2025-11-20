import ExcelJS from 'exceljs';
import { ActiveVacanciesReportData, AllCandidatesReportData, AllJobProfilesReportData, AllUsersReportData, ClosedVacanciesReportData, DepartmentHeadsReportData, FeedbackReportData, HRUsersReportData, RecruitmentSummaryReportData, UserActivityReportData, VacancyWiseApplicationsReportData } from "../../models/reports-and-analysis";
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
            createdAt: user.createdAt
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
            createdAt: user.createdAt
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
            createdAt: head.createdAt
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
            ? activity.lastLogin
            : 'Never',
            totalActions: activity.totalActions,
            recentActions: activity.recentActions.join('; ')
        });
        });

        worksheet.getColumn('recentActions').alignment = { wrapText: true };

        await this.sendExcelResponse(workbook, res, 'user-activity-report');
    }

    // All Candidates Report
    static async generateAllCandidatesReport(data: AllCandidatesReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        
        // Main candidate sheet
        const candidateSheet = workbook.addWorksheet('Candidates Overview');
        
        candidateSheet.columns = [
            { header: 'Candidate ID', key: 'candidateId', width: 12 },
            { header: 'Name', key: 'name', width: 25 },
            { header: 'Email', key: 'email', width: 30 },
            { header: 'Phone', key: 'phone', width: 15 },
            { header: 'LinkedIn', key: 'linkedIn', width: 35 },
            { header: 'GitHub', key: 'github', width: 35 },
            { header: 'Portfolio', key: 'portfolio', width: 35 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Join Date', key: 'joinDate', width: 12 },
            { header: 'Total Applications', key: 'totalApplications', width: 18 },
            { header: 'Registered On', key: 'createdAt', width: 15 }
        ];

        // Style headers
        candidateSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        candidateSheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF2E75B6' }
        };
        candidateSheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        // Add candidate data
        data.forEach(candidate => {
            candidateSheet.addRow({
                candidateId: candidate.candidateId,
                name: candidate.name,
                email: candidate.email,
                phone: candidate.phoneNumber || 'N/A',
                linkedIn: candidate.linkedIn || 'N/A',
                github: candidate.github || 'N/A',
                portfolio: candidate.portfolio || 'N/A',
                status: candidate.status,
                joinDate: candidate.joinDate ? candidate.joinDate : 'N/A',
                totalApplications: candidate.totalApplications,
                createdAt: candidate.createdAt
            });
        });

        // Applications detail sheet
        const applicationsSheet = workbook.addWorksheet('Applications Detail');
        
        applicationsSheet.columns = [
            { header: 'Candidate ID', key: 'candidateId', width: 12 },
            { header: 'Candidate Name', key: 'candidateName', width: 25 },
            { header: 'Application ID', key: 'applicationId', width: 15 },
            { header: 'Job Profile', key: 'jobProfile', width: 30 },
            { header: 'Department', key: 'department', width: 20 },
            { header: 'Vacancy ID', key: 'vacancyId', width: 12 },
            { header: 'Application Status', key: 'applicationStatus', width: 20 },
            { header: 'Applied Date', key: 'appliedDate', width: 15 },
            { header: 'Interview Count', key: 'interviewCount', width: 15 },
            { header: 'Last Interview Status', key: 'interviewStatus', width: 20 },
            { header: 'Last Interview Date', key: 'lastInterviewDate', width: 18 }
        ];

        // Style headers
        applicationsSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        applicationsSheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF70AD47' }
        };
        applicationsSheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        // Add application details
        data.forEach(candidate => {
            candidate.applications.forEach(app => {
                applicationsSheet.addRow({
                    candidateId: candidate.candidateId,
                    candidateName: candidate.name,
                    applicationId: app.applicationId,
                    jobProfile: app.jobProfileTitle,
                    department: app.department,
                    vacancyId: app.vacancyId || 'N/A',
                    applicationStatus: app.applicationStatus,
                    appliedDate: app.appliedDate ? app.appliedDate : 'N/A',
                    interviewCount: app.interviewCount,
                    interviewStatus: app.interviewStatus || 'N/A',
                    lastInterviewDate: app.lastInterviewDate ? app.lastInterviewDate : 'N/A'
                });
            });
        });

        // Add conditional formatting to application status column
        applicationsSheet.getColumn('applicationStatus').eachCell((cell, rowNumber) => {
            if (rowNumber > 1) { // Skip header
                const status = cell.value as string;
                if (status === 'Recruited') {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFC6EFCE' }
                    };
                } else if (status === 'Rejected' || status === 'Dropped') {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFC7CE' }
                    };
                } else if (status === 'Pending') {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFEB9C' }
                    };
                }
            }
        });

        await this.sendExcelResponse(workbook, res, 'all-candidates-report');
    }

    // Feedback Report
    static async generateFeedbackReport(data: FeedbackReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        
        // Summary Sheet
        const summarySheet = workbook.addWorksheet('Feedback Summary');
        
        summarySheet.columns = [
            { header: 'Candidate Name', key: 'candidateName', width: 25 },
            { header: 'Email', key: 'email', width: 30 },
            { header: 'Job Profile', key: 'jobProfile', width: 30 },
            { header: 'Department', key: 'department', width: 20 },
            { header: 'Interview Date', key: 'interviewDate', width: 15 },
            { header: 'Interview Time', key: 'timeSlot', width: 15 },
            { header: 'Interview Status', key: 'interviewStatus', width: 15 },
            { header: 'Total Interviewers', key: 'totalInterviewers', width: 18 },
            { header: 'Avg Basic Qual.', key: 'avgBasic', width: 15 },
            { header: 'Avg Additional Qual.', key: 'avgAddQual', width: 18 }, 
            { header: 'Avg Experience', key: 'avgExp', width: 15 },
            { header: 'Avg Achievements', key: 'avgAchieve', width: 18 },
            { header: 'Avg Performance', key: 'avgPerf', width: 15 },
            { header: 'Overall Average', key: 'overallAvg', width: 15 }
        ];

        // Style headers
        summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        summarySheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4472C4' }
        };
        summarySheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };

        // Add summary data
        data.forEach(feedback => {
            summarySheet.addRow({
                candidateName: feedback.candidateName,
                email: feedback.candidateEmail,
                jobProfile: feedback.jobProfileTitle,
                department: feedback.department,
                interviewDate: feedback.interviewDate,
                timeSlot: feedback.interviewTimeSlot,
                interviewStatus: feedback.interviewStatus,
                totalInterviewers: feedback.totalInterviewers,
                avgBasic: feedback.averageBasicQualifications?.toFixed(2) || 'N/A',
                avgAddQual: feedback.averageAdditionalQualifications?.toFixed(2) || 'N/A',
                avgExp: feedback.averageAdditionalExperience?.toFixed(2) || 'N/A',
                avgAchieve: feedback.averageAchievements?.toFixed(2) || 'N/A',
                avgPerf: feedback.averagePerformance?.toFixed(2) || 'N/A',
                overallAvg: feedback.overallAverage?.toFixed(2) || 'N/A'
            });
        });

        // Detailed Feedback Sheet
        const detailedSheet = workbook.addWorksheet('Detailed Feedback');
        
        detailedSheet.columns = [
            { header: 'Candidate Name', key: 'candidateName', width: 25 },
            { header: 'Candidate Email', key: 'candidateEmail', width: 30 },
            { header: 'Phone', key: 'phone', width: 15 },
            { header: 'LinkedIn', key: 'linkedIn', width: 35 },
            { header: 'Application ID', key: 'applicationId', width: 15 },
            { header: 'Application Status', key: 'applicationStatus', width: 18 },
            { header: 'Job Profile', key: 'jobProfile', width: 30 },
            { header: 'Department', key: 'department', width: 20 },
            { header: 'Interview Process', key: 'interviewProcess', width: 25 },
            { header: 'Interview Date', key: 'interviewDate', width: 15 },
            { header: 'Time Slot', key: 'timeSlot', width: 15 },
            { header: 'Meeting URL', key: 'meetingURL', width: 40 },
            { header: 'Interview Details', key: 'interviewDetails', width: 40 },
            { header: 'Interviewer Name', key: 'interviewerName', width: 25 },
            { header: 'Interviewer Email', key: 'interviewerEmail', width: 30 },
            { header: 'Interviewer Position', key: 'interviewerPosition', width: 30 },
            { header: 'Interviewer Dept', key: 'interviewerDept', width: 20 },
            { header: 'Feedback Status', key: 'feedbackStatus', width: 15 },
            { header: 'Basic Qualifications', key: 'basicQual', width: 18 },
            { header: 'Additional Qualifications', key: 'addQual', width: 20 },
            { header: 'Experience', key: 'experience', width: 15 },
            { header: 'Achievements', key: 'achievements', width: 15 },
            { header: 'Performance', key: 'performance', width: 15 },
            { header: 'Interviewer Avg', key: 'interviewerAvg', width: 15 },
            { header: 'Overall Comments', key: 'overallComments', width: 50 }
        ];

        // Style headers
        detailedSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        detailedSheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF70AD47' }
        };
        detailedSheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };

        // Add detailed feedback data
        data.forEach(feedback => {
            feedback.interviewers.forEach((interviewer, index) => {
                detailedSheet.addRow({
                    candidateName: index === 0 ? feedback.candidateName : '',
                    candidateEmail: index === 0 ? feedback.candidateEmail : '',
                    phone: index === 0 ? (feedback.candidatePhone || 'N/A') : '',
                    linkedIn: index === 0 ? (feedback.candidateLinkedIn || 'N/A') : '',
                    applicationId: index === 0 ? feedback.applicationId : '',
                    applicationStatus: index === 0 ? feedback.applicationStatus : '',
                    jobProfile: index === 0 ? feedback.jobProfileTitle : '',
                    department: index === 0 ? feedback.department : '',
                    interviewProcess: index === 0 ? feedback.interviewProcessName : '',
                    interviewDate: index === 0 ? feedback.interviewDate : '',
                    timeSlot: index === 0 ? feedback.interviewTimeSlot : '',
                    meetingURL: index === 0 ? (feedback.meetingURL || 'N/A') : '',
                    interviewDetails: index === 0 ? (feedback.interviewDetails || 'N/A') : '',
                    interviewerName: interviewer.interviewerName,
                    interviewerEmail: interviewer.interviewerEmail,
                    interviewerPosition: interviewer.interviewerJobProfile,
                    interviewerDept: interviewer.interviewerDepartment,
                    feedbackStatus: interviewer.feedbackStatus,
                    basicQual: interviewer.basicQualificationsFeedback ?? 'N/A',
                    addQual: interviewer.additionalQualificationsFeedback ?? 'N/A',
                    experience: interviewer.additionalExperienceFeedback ?? 'N/A',
                    achievements: interviewer.achievementsFeedback ?? 'N/A',
                    performance: interviewer.performanceFeedback ?? 'N/A',
                    interviewerAvg: interviewer.averageScore?.toFixed(2) || 'N/A',
                    overallComments: interviewer.overallFeedback || 'N/A'
                });
            });
            
            // Add a blank row between different candidates
            detailedSheet.addRow({});
        });

        // Style overall comments column for text wrapping
        detailedSheet.getColumn('overallComments').alignment = { wrapText: true, vertical: 'top' };
        detailedSheet.getColumn('interviewDetails').alignment = { wrapText: true, vertical: 'top' };

        await this.sendExcelResponse(workbook, res, 'feedback-report');
    }

    // All Job Profiles Report
    static async generateAllJobProfilesReport(data: AllJobProfilesReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('All Job Profiles');

        worksheet.columns = [
            { header: 'Job Profile ID', key: 'jobProfileId', width: 15 },
            { header: 'Job Profile Title', key: 'jobProfileTitle', width: 35 },
            { header: 'Department', key: 'department', width: 25 },
            { header: 'Carder Amount', key: 'carderAmount', width: 15 },
            { header: 'Status', key: 'status', width: 15 },
            { header: 'Total Users', key: 'totalUsers', width: 15 },
            { header: 'Total Vacancies', key: 'totalVacancies', width: 18 },
            { header: 'Active Vacancies', key: 'activeVacancies', width: 18 },
            { header: 'Total Applications', key: 'totalApplications', width: 20 },
            { header: 'Created At', key: 'createdAt', width: 20 }
        ];

        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4472C4' }
        };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        data.forEach(jp => {
            worksheet.addRow({
                jobProfileId: jp.jobProfileId,
                jobProfileTitle: jp.jobProfileTitle,
                department: jp.department,
                carderAmount: jp.carderAmount || 'N/A',
                status: jp.status,
                totalUsers: jp.totalUsers,
                totalVacancies: jp.totalVacancies,
                activeVacancies: jp.activeVacancies,
                totalApplications: jp.totalApplications,
                createdAt: jp.createdAt
            });
        });

        await this.sendExcelResponse(workbook, res, 'all-job-profiles-report');
    }

    // Active Vacancies Report
    static async generateActiveVacanciesReport(data: ActiveVacanciesReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Active Vacancies');

        worksheet.columns = [
            { header: 'Vacancy ID', key: 'vacancyId', width: 12 },
            { header: 'Job Profile', key: 'jobProfileTitle', width: 30 },
            { header: 'Department', key: 'department', width: 25 },
            { header: 'Start Date', key: 'startDate', width: 15 },
            { header: 'End Date', key: 'endDate', width: 15 },
            { header: 'Count', key: 'count', width: 10 },
            { header: 'Job Type', key: 'jobType', width: 20 },
            { header: 'Work Location', key: 'workLocationType', width: 18 },
            { header: 'Total Applications', key: 'totalApplications', width: 20 },
            { header: 'Created At', key: 'createdAt', width: 20 }
        ];

        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF70AD47' }
        };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        data.forEach(v => {
            worksheet.addRow({
                vacancyId: v.vacancyId,
                jobProfileTitle: v.jobProfileTitle,
                department: v.department,
                startDate: v.startDate,
                endDate: v.endDate,
                count: v.count,
                jobType: v.jobType,
                workLocationType: v.workLocationType,
                totalApplications: v.totalApplications,
                createdAt: v.createdAt
            });
        });

        await this.sendExcelResponse(workbook, res, 'active-vacancies-report');
    }

    // Closed Vacancies Report
    static async generateClosedVacanciesReport(data: ClosedVacanciesReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Closed Vacancies');

        worksheet.columns = [
            { header: 'Vacancy ID', key: 'vacancyId', width: 12 },
            { header: 'Job Profile', key: 'jobProfileTitle', width: 30 },
            { header: 'Department', key: 'department', width: 25 },
            { header: 'Start Date', key: 'startDate', width: 15 },
            { header: 'End Date', key: 'endDate', width: 15 },
            { header: 'Count', key: 'count', width: 10 },
            { header: 'Job Type', key: 'jobType', width: 20 },
            { header: 'Work Location', key: 'workLocationType', width: 18 },
            { header: 'Total Applications', key: 'totalApplications', width: 20 },
            { header: 'Closed Date', key: 'closedDate', width: 20 }
        ];

        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFED7D31' }
        };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        data.forEach(v => {
            worksheet.addRow({
                vacancyId: v.vacancyId,
                jobProfileTitle: v.jobProfileTitle,
                department: v.department,
                startDate: v.startDate,
                endDate: v.endDate,
                count: v.count,
                jobType: v.jobType,
                workLocationType: v.workLocationType,
                totalApplications: v.totalApplications,
                closedDate: v.closedDate
            });
        });

        await this.sendExcelResponse(workbook, res, 'closed-vacancies-report');
    }

    // Vacancy-wise Applications Report
    static async generateVacancyWiseApplicationsReport(data: VacancyWiseApplicationsReportData[], res: Response) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Vacancy-wise Applications');

        worksheet.columns = [
            { header: 'Vacancy ID', key: 'vacancyId', width: 12 },
            { header: 'Job Profile', key: 'jobProfileTitle', width: 30 },
            { header: 'Department', key: 'department', width: 25 },
            { header: 'Vacancy Status', key: 'vacancyStatus', width: 15 },
            { header: 'Start Date', key: 'startDate', width: 15 },
            { header: 'End Date', key: 'endDate', width: 15 },
            { header: 'Total Applications', key: 'totalApplications', width: 20 },
            { header: 'Pending', key: 'pendingApplications', width: 12 },
            { header: 'Selected', key: 'selectedApplications', width: 12 },
            { header: 'Interview Processing', key: 'interviewProcessingApplications', width: 20 },
            { header: 'Interview Done', key: 'interviewDoneApplications', width: 18 },
            { header: 'Approved', key: 'approvedApplications', width: 12 },
            { header: 'Recruited', key: 'recruitedApplications', width: 12 },
            { header: 'Rejected', key: 'rejectedApplications', width: 12 },
            { header: 'Dropped', key: 'droppedApplications', width: 12 }
        ];

        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF5B9BD5' }
        };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        data.forEach(v => {
            worksheet.addRow({
                vacancyId: v.vacancyId,
                jobProfileTitle: v.jobProfileTitle,
                department: v.department,
                vacancyStatus: v.vacancyStatus,
                startDate: v.startDate,
                endDate: v.endDate,
                totalApplications: v.totalApplications,
                pendingApplications: v.pendingApplications,
                selectedApplications: v.selectedApplications,
                interviewProcessingApplications: v.interviewProcessingApplications,
                interviewDoneApplications: v.interviewDoneApplications,
                approvedApplications: v.approvedApplications,
                recruitedApplications: v.recruitedApplications,
                rejectedApplications: v.rejectedApplications,
                droppedApplications: v.droppedApplications
            });
        });

        await this.sendExcelResponse(workbook, res, 'vacancy-wise-applications-report');
    }

    // Recruitment Summary Report
    static async generateRecruitmentSummaryReport(data: RecruitmentSummaryReportData, res: Response) {
        const workbook = new ExcelJS.Workbook();
        
        // Summary Sheet
        const summarySheet = workbook.addWorksheet('Overall Summary');
        
        summarySheet.columns = [
            { header: 'Metric', key: 'metric', width: 35 },
            { header: 'Value', key: 'value', width: 20 }
        ];

        summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        summarySheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF2E75B6' }
        };

        // Add overall metrics
        summarySheet.addRow({ metric: 'Total Vacancies', value: data.totalVacancies });
        summarySheet.addRow({ metric: 'Active Vacancies', value: data.activeVacancies });
        summarySheet.addRow({ metric: 'Closed Vacancies', value: data.closedVacancies });
        summarySheet.addRow({ metric: 'Total Applications', value: data.totalApplications });
        summarySheet.addRow({ metric: 'Total Candidates', value: data.totalCandidates });
        summarySheet.addRow({ metric: 'Total Recruitments', value: data.totalRecruitments });
        summarySheet.addRow({ metric: 'Average Time to Hire (days)', value: data.averageTimeToHire || 'N/A' });
        
        // Add empty row
        summarySheet.addRow({});
        
        // Add status breakdown
        summarySheet.addRow({ metric: 'Pending Applications', value: data.pendingApplications });
        summarySheet.addRow({ metric: 'Selected Applications', value: data.selectedApplications });
        summarySheet.addRow({ metric: 'Interview Processing', value: data.interviewProcessingApplications });
        summarySheet.addRow({ metric: 'Interview Done', value: data.interviewDoneApplications });
        summarySheet.addRow({ metric: 'Approved Applications', value: data.approvedApplications });
        summarySheet.addRow({ metric: 'Recruited Applications', value: data.recruitedApplications });
        summarySheet.addRow({ metric: 'Rejected Applications', value: data.rejectedApplications });

        // Department-wise Sheet
        const deptSheet = workbook.addWorksheet('Department-wise Stats');
        
        deptSheet.columns = [
            { header: 'Department ID', key: 'departmentId', width: 15 },
            { header: 'Department Name', key: 'departmentName', width: 30 },
            { header: 'Total Vacancies', key: 'totalVacancies', width: 18 },
            { header: 'Total Applications', key: 'totalApplications', width: 20 },
            { header: 'Total Recruitments', key: 'totalRecruitments', width: 20 }
        ];

        deptSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        deptSheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF70AD47' }
        };

        data.departmentStats.forEach(dept => {
            deptSheet.addRow({
                departmentId: dept.departmentId,
                departmentName: dept.departmentName,
                totalVacancies: dept.totalVacancies,
                totalApplications: dept.totalApplications,
                totalRecruitments: dept.totalRecruitments
            });
        });

        // Job Profile-wise Sheet
        const jpSheet = workbook.addWorksheet('Job Profile-wise Stats');
        
        jpSheet.columns = [
            { header: 'Job Profile ID', key: 'jobProfileId', width: 15 },
            { header: 'Job Profile Title', key: 'jobProfileTitle', width: 35 },
            { header: 'Department', key: 'department', width: 25 },
            { header: 'Total Vacancies', key: 'totalVacancies', width: 18 },
            { header: 'Total Applications', key: 'totalApplications', width: 20 },
            { header: 'Total Recruitments', key: 'totalRecruitments', width: 20 }
        ];

        jpSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        jpSheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFC000' }
        };

        data.jobProfileStats.forEach(jp => {
            jpSheet.addRow({
                jobProfileId: jp.jobProfileId,
                jobProfileTitle: jp.jobProfileTitle,
                department: jp.department,
                totalVacancies: jp.totalVacancies,
                totalApplications: jp.totalApplications,
                totalRecruitments: jp.totalRecruitments
            });
        });

        await this.sendExcelResponse(workbook, res, 'recruitment-summary-report');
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