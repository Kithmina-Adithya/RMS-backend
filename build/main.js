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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = __importDefault(require("./config/config"));
// npx ts-node src/main.ts
const express_1 = __importDefault(require("express"));
const helmet = require("helmet");
const winston_1 = __importDefault(require("winston"));
const routes_1 = __importDefault(require("./application/routes"));
const error_middleware_1 = __importDefault(require("./application/middlewares/error.middleware"));
const notfounderror_middleware_1 = __importDefault(require("./application/middlewares/notfounderror.middleware"));
const { combine, timestamp, json } = winston_1.default.format;
const morgan = require("morgan");
const Writable = require("stream").Writable;
const cors_1 = __importDefault(require("cors"));
require("dotenv").config();
require("dotenv/config");
const index_1 = require("./infrastructure/connection/index");
const vacancy_data_source_1 = require("./data/data-sources/postgresql/vacancy-data-source");
const vacancySchedular_1 = require("./domain/services/Scheduler/vacancySchedular");
const user_repository_1 = require("./domain/repositories/user-repository");
const user_data_source_1 = require("./data/data-sources/postgresql/user-data-source");
const user_entity_1 = require("./infrastructure/entities/user-entity");
const datasource_1 = require("./infrastructure/connection/datasource");
(() => __awaiter(void 0, void 0, void 0, function* () {
    const server = (0, express_1.default)();
    server.use(express_1.default.json());
    server.use(helmet());
    server.use((0, cors_1.default)());
    class TerminalStream extends Writable {
        write(data) {
            // Here you send the log line to wherever you need
            var line = JSON.parse(data);
            if (line.statusCode >= 500)
                logger.error(line);
            if (line.statusCode >= 400)
                logger.warn(line);
            if (line.statusCode >= 100)
                logger.info(line);
        }
    }
    let terminalWriter = new TerminalStream();
    const logger = winston_1.default.createLogger({
        level: config_1.default.LOG_LEVEL,
        format: combine(timestamp(), json()),
        transports: [
            new winston_1.default.transports.Console(),
            new winston_1.default.transports.File({
                filename: "combined.log",
            }),
        ],
    });
    morgan.token("json", function (req, res) {
        return JSON.stringify({
            url: req.originalUrl,
            method: req.method,
            httpVersion: req.httpVersion,
            statusCode: res.statusCode,
        });
    });
    server.use(morgan(":json", { stream: terminalWriter }));
    // await mongoose.connect(config.MONGO_DB_URL+'/samples?retryWrites=true&w=majority');
    // const connection = mongoose.connection;
    // connection.once("open", function() {
    //     console.log("MongoDB database connection established successfully");
    // });
    try {
        yield (0, index_1.ConnectToDatabase)();
        // Wait a bit to ensure connection is fully ready
        yield new Promise(resolve => setTimeout(resolve, 1000));
        // Verify connection is initialized
        if (!datasource_1.AppDataSource.isInitialized) {
            throw new Error('Database connection not initialized');
        }
    }
    catch (error) {
        logger.error('Failed to connect to database:', error);
        process.exit(1);
    }
    // Initialize vacancy scheduler
    const vacancyRepository = new vacancy_data_source_1.VacancyRepositoryImpl();
    const userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
    const userDataSource = new user_data_source_1.PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new user_repository_1.UserRepositoryImpl(userDataSource);
    try {
        const vacancySchedulerService = new vacancySchedular_1.VacancySchedulerService(logger, vacancyRepository, userRepositoryImpl);
        vacancySchedulerService.initializeScheduler();
    }
    catch (error) {
        logger.error('Failed to initialize vacancy scheduler:', error);
    }
    console.log("\nAPI_VERSION_PREFIX_V1", process.env.API_VERSION_PREFIX_V1);
    server.use("/" + process.env.API_VERSION_PREFIX_V1, yield new routes_1.default().setRoutes());
    server.listen(config_1.default.PORT, () => console.log("Running on http://localhost:" + config_1.default.PORT + "/" + process.env.API_VERSION_PREFIX_V1 + "\n"));
    server.use(error_middleware_1.default);
    server.use(notfounderror_middleware_1.default);
    // process.on('exit',()=>{
    //   connection.close()
    // })
}))();
