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
exports.GetApplicationIdsByVacancyIdUseCase = exports.GetSelectorsByVacancyIdUseCase = exports.GetVacancyByDepartmentIdUseCase = exports.GetVacancyByIdUseCase = exports.GetAllVacancyCardsUseCase = void 0;
const Errors_1 = require("../../../utils/Errors");
const error_codes_1 = require("../../../config/error.codes");
const error_types_1 = require("../../../config/error.types");
class GetAllVacancyCardsUseCase {
    constructor(vacancyRepository) {
        this.vacancyRepository = vacancyRepository;
    }
    execute() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.vacancyRepository.getAllVacancyDetails();
        });
    }
}
exports.GetAllVacancyCardsUseCase = GetAllVacancyCardsUseCase;
class GetVacancyByIdUseCase {
    constructor(vacancyRepository) {
        this.vacancyRepository = vacancyRepository;
    }
    execute(vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.vacancyRepository.getVacancyById(vacancyId);
        });
    }
}
exports.GetVacancyByIdUseCase = GetVacancyByIdUseCase;
class GetVacancyByDepartmentIdUseCase {
    constructor(vacancyRepository) {
        this.vacancyRepository = vacancyRepository;
    }
    execute(departmentId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.vacancyRepository.getVacanciesByDepartmentId(departmentId);
        });
    }
}
exports.GetVacancyByDepartmentIdUseCase = GetVacancyByDepartmentIdUseCase;
class GetSelectorsByVacancyIdUseCase {
    constructor(vacancyRepository, userRepository) {
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
    }
    execute(vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            // Get selector user IDs from the vacancy/selector table
            const selectorUserIds = yield this.vacancyRepository.getSelectorIdsByVacancyId(vacancyId);
            if (!selectorUserIds || selectorUserIds.length === 0) {
                return [];
            }
            // Fetch user details for each selector
            const selectorDetails = yield Promise.all(selectorUserIds.map((userId) => __awaiter(this, void 0, void 0, function* () {
                const user = yield this.userRepository.findById(userId);
                if (user) {
                    return {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    };
                }
                return null;
            })));
            // Filter out any null values (in case some users weren't found)
            return selectorDetails.filter((selector) => selector !== null);
        });
    }
}
exports.GetSelectorsByVacancyIdUseCase = GetSelectorsByVacancyIdUseCase;
class GetApplicationIdsByVacancyIdUseCase {
    constructor(vacancyRepository, applicationRepository) {
        this.vacancyRepository = vacancyRepository;
        this.applicationRepository = applicationRepository;
    }
    execute(vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            // check the vacancy exists
            const vacancy = yield this.vacancyRepository.getVacancyById(vacancyId);
            if (!vacancy) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E8, "Vacancy not found", true, error_types_1.ErrorTypes.DATA);
            }
            // get the job profile id from the vacancy
            const jobProfileId = vacancy.job_profile_id;
            // check the job profile id exists
            if (!jobProfileId) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E8, "Job Profile not found for the vacancy", true, error_types_1.ErrorTypes.DATA);
            }
            // get the application details using the job profile id
            const applicationIds = yield this.applicationRepository.getApplicationDetailsByJobProfileId(jobProfileId);
            return applicationIds;
        });
    }
}
exports.GetApplicationIdsByVacancyIdUseCase = GetApplicationIdsByVacancyIdUseCase;
