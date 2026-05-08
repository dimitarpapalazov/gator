import { readConfig, setUser } from "./config.js";
import { fetchFeed } from "./feed.js";
import { createUser, getUserByName, getUsers, truncateUsers } from "./lib/db/queries/users.js";

export type CommandsRegistry = Record<string, CommandHandler>;

export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error("No arguments provided for login");
    }

    const username = args[0];
    const userInDatabase = await getUserByName(username);

    if (!userInDatabase) {
        throw new Error(`No user registered with name: ${username}`);
    }

    setUser(username);
    console.log("Current username set to:", username);
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error("No arguments provided for register");
    }

    const name = args[0];
    const alreadyExists = await getUserByName(name);

    if (alreadyExists) {
        throw new Error(`User with name: ${name} already exists`);
    }

    const user = await createUser(name);
    console.log("Registered user with data:", user);
    setUser(name);
    console.log("Current username set to:", name);
}

export async function handlerReset(cmdName: string, ...args: string[]) {
    const result = await truncateUsers();

    if (!result) {
        throw new Error("Failed truncating users");
    }

    console.log("Successfully truncated users");
}

export async function handlerUsers(cmdName: string, ...args: string[]) {
    const users = await getUsers();
    const config = readConfig();

    for (const user of users) {
        let line = `* ${user.name}`;

        if (user.name === config.currentUserName) {
            line += " (current)";
        }

        console.log(line);
    }
}

export async function handlerAgg(cmdName: string, ...args: string[]) {
    const feed = await fetchFeed("https://www.wagslane.dev/index.xml");

    if (!feed) {
        throw new Error("agg command failed");
    }

    console.log(JSON.stringify(feed, undefined, 4));
}

export function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler) {
    registry[cmdName] = handler;
}

export async function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]) {
    const handler = registry[cmdName];

    if (!handler) {
        throw new Error(`No command registered with name: ${cmdName}`);
    }

    await handler(cmdName, ...args);
}

type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;