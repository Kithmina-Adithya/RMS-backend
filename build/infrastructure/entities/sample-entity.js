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
exports.SampleEntity = void 0;
const typeorm_1 = require("typeorm");
let SampleEntity = class SampleEntity {
    constructor() {
        this.status = "active";
    }
};
exports.SampleEntity = SampleEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], SampleEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }) // Correct usage: No arguments are passed here if default options are used
    ,
    __metadata("design:type", String)
], SampleEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "enum", enum: ["active", "inactive"], default: "active" }),
    __metadata("design:type", String)
], SampleEntity.prototype, "status", void 0);
exports.SampleEntity = SampleEntity = __decorate([
    (0, typeorm_1.Entity)("sampleEntity") // Correct usage: No arguments are passed here
], SampleEntity);
