import fs from "fs";
import path from "path";
import os from "os";

export function setUser(userName: string) {
    const config = readConfig();
    config.currentUserName = userName;
    writeConfig(config);
}

export function readConfig(): Config {
    const content = fs.readFileSync(getConfigFilePath(), { encoding: "utf-8" });
    const parsed = JSON.parse(content);
    const config = validateConfig(parsed);
    return config;
}

type Config = {
    dbUrl: string,
    currentUserName: string,
};

function getConfigFilePath() {
    return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(config: Config) {
    const rawConfig = {
        db_url: config.dbUrl,
        current_user_name: config.currentUserName
    };

    fs.writeFileSync(getConfigFilePath(), JSON.stringify(rawConfig));
}

function validateConfig(rawConfig: any): Config {
    const validDbUrl = typeof rawConfig.db_url === "string";
    const validCurrentUserName = typeof rawConfig.current_user_name === "string" || typeof rawConfig.current_user_name === "undefined";

    if (validDbUrl && validCurrentUserName) {
        return {
            dbUrl: rawConfig.db_url,
            currentUserName: rawConfig.current_user_name,
        };
    }

    throw new Error("Invalid config");
}