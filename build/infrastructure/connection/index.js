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
exports.ConnectToDatabase = void 0;
const datasource_1 = require("./datasource");
const ConnectToDatabase = () => __awaiter(void 0, void 0, void 0, function* () {
    datasource_1.AppDataSource.initialize()
        .then(() => {
        console.log("Data Source has been initialized!\n");
    })
        .catch((err) => {
        console.error("Error during Data Source initialization", err);
    });
});
exports.ConnectToDatabase = ConnectToDatabase;
