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
exports.SampleRepositoryImpl = void 0;
class SampleRepositoryImpl {
    constructor(sampleDataSource) {
        this.sampleDataSource = sampleDataSource;
    }
    getSample(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield this.sampleDataSource.getById(id);
                return result;
            }
            catch (error) {
                throw error;
            }
        });
    }
    createSample(contact) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.sampleDataSource.create(contact);
            }
            catch (error) {
                throw error;
            }
        });
    }
}
exports.SampleRepositoryImpl = SampleRepositoryImpl;
