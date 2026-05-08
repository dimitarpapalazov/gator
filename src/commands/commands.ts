import { middlewareLoggedIn } from "src/middlewares.js";
import { User } from "../schema.js";
import { handlerReset } from "./reset.js";
import { handlerLogin, handlerRegister, handlerUsers } from "./users.js";
import { handlerAddfeed, handlerAgg, handlerFeeds, handlerFollow, handlerUnfollow } from "./feeds.js";
import { handlerFollowing } from "./feedFollows.js";
import { handlerBrowse } from "./posts.js";

export type CommandsRegistry = Record<string, CommandHandler>;
export function getRegistry() {
    const registry = {} as CommandsRegistry;

    registerCommand(registry, "login", handlerLogin);
    registerCommand(registry, "register", handlerRegister);
    registerCommand(registry, "reset", handlerReset);
    registerCommand(registry, "users", handlerUsers);
    registerCommand(registry, "agg", handlerAgg);
    registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddfeed));
    registerCommand(registry, "feeds", handlerFeeds);
    registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
    registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
    registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
    registerCommand(registry, "browse", middlewareLoggedIn(handlerBrowse));

    return registry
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

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;
export type UserCommandHandler = (cmdName: string, user: User, ...args: string[]) => Promise<void>;