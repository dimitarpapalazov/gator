import { readConfig, setUser } from "./config.js";
import { fetchFeed } from "./feed.js";
import { createFeedFollow, deleteFeedFollow, getFeedFollowsForFeed, getFeedFollowsForUser, truncateFeedFollows } from "./lib/db/queries/feedFollows.js";
import { createFeed, getFeedByUrl, getFeeds, truncateFeeds } from "./lib/db/queries/feeds.js";
import { createUser, getUserByName, getUsers, truncateUsers } from "./lib/db/queries/users.js";
import { Feed, User } from "./schema.js";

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
    const users = await truncateUsers();
    const feeds = await truncateFeeds();
    const feedFollows = await truncateFeedFollows();

    if (!users || !feeds || !feedFollows) {
        throw new Error("Failed truncating tables");
    }

    console.log("Successfully truncated tables");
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

export async function handlerAddfeed(cmdName: string, user: User, ...args: string[]) {
    if (args.length < 2) {
        throw new Error("Needed 2 arguments provided for addfeed");
    }

    const name = args[0];
    const url = args[1];
    const feed = await createFeed(name, url);

    if (!feed) {
        throw new Error("Failed creating feed");
    }

    const feedFollow = await createFeedFollow(feed.id, user.id);

    if (!feedFollow) {
        throw new Error("Failed creating feed follow");
        // revert feed changes
    }

    printFeed(feed, user);
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
    const feeds = await getFeeds();
    const size = feeds.length;

    if (size === 0) {
        console.log("No feeds found!");
        return;
    }

    for (const feed of feeds) {
        const feedFollows = await getFeedFollowsForFeed(feed);

        if (!feedFollows) {
            throw new Error(`No user found for feed: ${feed.url}`);
        }

        const users = feedFollows.map(feedFollow => feedFollow.users);
        printFeed(feed, users);
        console.log("------");
    }
}

export async function handlerFollow(cmdName: string, user: User, ...args: string[]) {
    if (args.length < 1) {
        throw new Error("Needed url argument provided for follow");
    }

    const url = args[0];
    const feed = await getFeedByUrl(url);

    if (!feed) {
        throw new Error(`No feed with url: ${url} found`);
    }

    const feedFollow = await createFeedFollow(feed.id, user.id);

    if (!feedFollow) {
        throw new Error("Failed creating feed follow");
    }

    console.log(`Feed: ${feedFollow.feeds.name}`);
    console.log(`User: ${feedFollow.users.name}`);
}

export async function handlerFollowing(cmdName: string, user: User, ...args: string[]) {
    const username = user.name;
    const feeds = await getFeedFollowsForUser(user);

    if (feeds.length === 0) {
        console.log("No following feeds found for current user:", username);
        return;
    }

    console.log(`${username} feeds:`);

    for (const feed of feeds) {
        console.log(`* ${feed.feeds.name}`);
    }
}

export async function handlerUnfollow(cmdName: string, user: User, ...args: string[]) {
    if (args.length < 1) {
        throw new Error("Needed url argument provided for follow");
    }

    const url = args[0];
    const feed = await getFeedByUrl(url);

    if (!feed) {
        throw new Error(`No feed with url: ${url} found`);
    }

    const isDeleted = await deleteFeedFollow(feed, user);

    if (!isDeleted) {
        throw new Error("Failed deleting feed follow");
    }

    console.log(`${user.name} unfollowed: ${url}`);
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

function printFeed(feed: Feed, users: User | User[]) {
    if (!Array.isArray(users)) {
        users = [users];
    }

    console.log("-Feed-");
    console.log(`ID: ${feed.id}`);
    console.log(`Created At: ${feed.createdAt}`);
    console.log(`Updated At: ${feed.updatedAt}`);
    console.log(`Name: ${feed.name}`);
    console.log(`URL: ${feed.url}`);
    console.log(`Users:`);

    for (const user of users) {
        console.log(`\t${user.name}`)
    }
}

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;
export type UserCommandHandler = (cmdName: string, user: User, ...args: string[]) => Promise<void>;