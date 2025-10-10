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
exports.SelectorEntity = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user-entity");
const vacancy_entity_1 = require("./vacancy-entity");
let SelectorEntity = class SelectorEntity {
};
exports.SelectorEntity = SelectorEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], SelectorEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], SelectorEntity.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], SelectorEntity.prototype, "vacancy_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], SelectorEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.UserEntity, user => user.selectors),
    (0, typeorm_1.JoinColumn)({ name: "userId" }),
    __metadata("design:type", user_entity_1.UserEntity)
], SelectorEntity.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vacancy_entity_1.VacancyEntity, vacancy => vacancy.selectors),
    (0, typeorm_1.JoinColumn)({ name: "vacancy_id" }),
    __metadata("design:type", vacancy_entity_1.VacancyEntity)
], SelectorEntity.prototype, "vacancy", void 0);
exports.SelectorEntity = SelectorEntity = __decorate([
    (0, typeorm_1.Entity)("selectors")
], SelectorEntity);
