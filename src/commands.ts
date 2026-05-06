import { setUser } from "./config.js";

export type CommandsRegistry = Record<string, CommandHandler>;

export function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error("No arguments provided for login");
    }

    const username = args[0];
    setUser(username);
    console.log("Current username set to:", username);
}

export function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler) {
    registry[cmdName] = handler;
}

export function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]) {
    const handler = registry[cmdName];

    if (!handler) {
        throw new Error(`No command registered with name: ${cmdName}`);
    }

    handler(cmdName, ...args);
}

type CommandHandler = (cmdName: string, ...args: string[]) => void;