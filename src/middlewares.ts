import { CommandHandler, UserCommandHandler } from "./commands/commands.js";
import { readConfig } from "./config.js";
import { getUserByName } from "./lib/db/queries/users.js";

export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
    return async (cmdName: string, ...args: string[]): Promise<void> => {
        const config = readConfig();
        const username = config.currentUserName

        if (!username) {
            throw new Error(`User not logged in`);
        }

        const user = await getUserByName(username);

        if (!user) {
            throw new Error(`User ${username} not found`);
        }

        await handler(cmdName, user, ...args)
    }
};