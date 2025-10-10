"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserFeedbackEntity = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user-entity");
const feedback_entity_1 = require("./feedback-entity");
let UserFeedbackEntity = class UserFeedbackEntity {
};
exports.UserFeedbackEntity = UserFeedbackEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], UserFeedbackEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], UserFeedbackEntity.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], UserFeedbackEntity.prototype, "feedback_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], UserFeedbackEntity.prototype, "general_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], UserFeedbackEntity.prototype, "comm_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], UserFeedbackEntity.prototype, "comment", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserFeedbackEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], UserFeedbackEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.UserEntity, user => user.userFeedbacks),
    (0, typeorm_1.JoinColumn)({ name: "userId" }),
    __metadata("design:type", user_entity_1.UserEntity)
], UserFeedbackEntity.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => feedback_entity_1.FeedbackEntity, feedback => feedback.userFeedbacks),
    (0, typeorm_1.JoinColumn)({ name: "feedback_id" }),
    __metadata("design:type", feedback_entity_1.FeedbackEntity)
], UserFeedbackEntity.prototype, "feedback", void 0);
exports.UserFeedbackEntity = UserFeedbackEntity = __decorate([
    (0, typeorm_1.Entity)("user_feedback")
], UserFeedbackEntity);
