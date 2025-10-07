import { AppDataSource } from "./datasource";

export const ConnectToDatabase = async () => {
    AppDataSource.initialize()
        .then(() => {
            console.log("Data Source has been initialized!\n");
        })
        .catch((err) => {
            console.error("Error during Data Source initialization", err);
        });
};
