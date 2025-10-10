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
exports.DeleteUser = void 0;
const error_codes_1 = require("../../../config/error.codes");
const error_types_1 = require("../../../config/error.types");
const Errors_1 = require("../../../utils/Errors");
class DeleteUser {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    execute(id) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!id || id <= 0) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E2, "Invalid user ID: ID must be a positive integer", true, error_types_1.ErrorTypes.DATA);
            }
            const user = yield this.userRepository.findById(id);
            if (!user) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E3, `User with ID ${id} not found`, true, error_types_1.ErrorTypes.DATA);
            }
            return yield this.userRepository.delete(id);
        });
    }
}
exports.DeleteUser = DeleteUser;
