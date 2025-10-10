"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.NodemailerEmailProvider = void 0;
const nodemailer = __importStar(require("nodemailer"));
class NodemailerEmailProvider {
    constructor() {
        // Configure your email service here
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }
    sendEmail(emailData) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const mailOptions = {
                    from: process.env.FROM_EMAIL || 'noreply@orelit.com',
                    to: emailData.to,
                    subject: emailData.subject,
                    text: emailData.text,
                    html: emailData.html,
                    attachments: (_a = emailData.attachments) === null || _a === void 0 ? void 0 : _a.map(attachment => ({
                        filename: attachment.filename,
                        content: attachment.content,
                        contentType: attachment.contentType
                    }))
                };
                const info = yield this.transporter.sendMail(mailOptions);
                console.log('Email sent: ' + info.messageId);
                return true;
            }
            catch (error) {
                console.error('Error sending email:', error);
                return false;
            }
        });
    }
    sendWelcomeEmail(userEmail, username, temporaryPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            // This method is not needed in the provider as it's handled by the EmailService
            throw new Error('Use EmailService.sendWelcomeEmail instead');
        });
    }
    sendPasswordResetEmail(userEmail, username, newPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            // This method is not needed in the provider as it's handled by the EmailService
            throw new Error('Use EmailService.sendPasswordResetEmail instead');
        });
    }
}
exports.NodemailerEmailProvider = NodemailerEmailProvider;
