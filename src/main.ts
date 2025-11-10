import config from "./config/config";
// npx ts-node src/main.ts
import express from "express";
const helmet = require("helmet");
import path from "path";
import winston, { Logger } from "winston";
import AppRoute from "./application/routes";
import handleError from "./application/middlewares/error.middleware";
import handleNotFoundError from "./application/middlewares/notfounderror.middleware";
import PublicAppRoute from "./application/routes/public-app-route";
import { applyCareerMiddlewares } from "./application/middlewares/career-page/";

const { combine, timestamp, json } = winston.format;
const morgan = require("morgan");
const Writable = require("stream").Writable;
import cors from "cors";
require("dotenv").config();
import 'dotenv/config';

import { ConnectToDatabase } from "./infrastructure/connection/index";
import { VacancyRepositoryImpl } from "./data/data-sources/postgresql/vacancy-data-source";
import { VacancySchedulerService } from "./domain/services/Scheduler/vacancySchedular";
import { UserRepositoryImpl } from "./domain/repositories/user-repository";
import { PostgreSQLUserDataSource } from "./data/data-sources/postgresql/user-data-source";
import { UserEntity } from "./infrastructure/entities/user-entity";
import { AppDataSource } from "./infrastructure/connection/datasource";

(async () => {
    const server = express();
    server.use(express.json());
    server.use(helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" }
    }));
    server.use(cors({
        origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:8080'], // Your frontend URLs
        credentials: true
    }));
    server.use(express.urlencoded({ extended: true }));

    const uploadsPath = path.join(process.cwd(), 'uploads');
    server.use('/uploads', cors(), express.static(uploadsPath));
    console.log('Static files serving from:', uploadsPath);

    class TerminalStream extends Writable {
        write(data: any) {
            // Here you send the log line to wherever you need
            var line = JSON.parse(data);
            if (line.statusCode >= 500) logger.error(line);
            if (line.statusCode >= 400) logger.warn(line);
            if (line.statusCode >= 100) logger.info(line);
        }
    }

    let terminalWriter = new TerminalStream();

    const logger = winston.createLogger({
        level: config.LOG_LEVEL,
        format: combine(timestamp(), json()),
        transports: [
            new winston.transports.Console(),
            new winston.transports.File({
                filename: "combined.log",
            }),
        ],
    });

    morgan.token("json", function (req: any, res: any) {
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
        await ConnectToDatabase();
        
        // Wait a bit to ensure connection is fully ready
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Verify connection is initialized
        if (!AppDataSource.isInitialized) {
            throw new Error('Database connection not initialized');
        }
    } catch (error) {
        logger.error('Failed to connect to database:', error);
        process.exit(1);
    }

    // Initialize vacancy scheduler
    const vacancyRepository = new VacancyRepositoryImpl();

    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);
    
    try {
        const vacancySchedulerService = new VacancySchedulerService(logger, vacancyRepository, userRepositoryImpl);
        vacancySchedulerService.initializeScheduler();
    } catch (error) {
        logger.error('Failed to initialize vacancy scheduler:', error);
    }

    console.log("\nAPI_VERSION_PREFIX_V1", process.env.API_VERSION_PREFIX_V1);
    server.use(
        "/" + process.env.API_VERSION_PREFIX_V1,
        await new AppRoute().setRoutes()
    );

    // ------------------- Public Routes (Career Page) -------------------
    applyCareerMiddlewares(server);
    server.use("/public", await new PublicAppRoute().setRoutes());

    server.listen(config.PORT, () =>
        console.log("Running on http://localhost:" + config.PORT + "/" + process.env.API_VERSION_PREFIX_V1 + "\n")
    );
    server.use(handleError);
    server.use(handleNotFoundError);
    // process.on('exit',()=>{
    //   connection.close()
    // })
})();
