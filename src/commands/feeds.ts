import { scrapeFeeds } from "src/aggregations.js";
import { fetchFeed } from "src/feed.js";
import { createFeedFollow, deleteFeedFollow, getFeedFollowsForFeed } from "src/lib/db/queries/feedFollows.js";
import { createFeed, getFeedByUrl, getFeeds } from "src/lib/db/queries/feeds.js";
import { Feed, User } from "src/schema.js";

export async function handlerAgg(cmdName: string, ...args: string[]) {
    if (args.length < 1) {
        throw new Error("Needed time_between_reqs argument provided for agg");
    }

    const duration = args[0];
    const timeBetweenReqs = parseDuration(duration);

    const handleError = (error: unknown) => {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error(error);
        }
    }

    console.log(`Collecting feeds every ${duration}`);
    scrapeFeeds().catch(handleError);

    const interval = setInterval(() => {
        scrapeFeeds().catch(handleError);
    }, timeBetweenReqs);

    await new Promise<void>((resolve) => {
        process.on("SIGINT", () => {
            console.log("Shutting down feed aggregator...");
            clearInterval(interval);
            resolve();
        });
    });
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

function parseDuration(durationStr: string): number {
    const regex = /^(\d+)(ms|s|m|h)$/;
    const match = durationStr.match(regex);

    if (match === null) {
        throw new Error("duration not parsable");
    }

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
        case "ms":
            return value;
        case "s":
            return value * 1000;
        case "m":
            return value * 1000 * 60;
        case "h":
            return value * 1000 * 60 * 60;
        default:
            throw new Error("Unknown time unit")
    }
}