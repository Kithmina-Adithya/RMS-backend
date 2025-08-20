import { AppDataSource } from "./datasource";

export const ConnectToDatabase = async () => {
    AppDataSource.initialize()
        .then(() => {
            console.log("Data Source has been initialized!");
        })
        .catch((err) => {
            console.error("Error during Data Source initialization", err);
        });
};
