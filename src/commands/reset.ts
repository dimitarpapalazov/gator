import { truncateFeedFollows } from "src/lib/db/queries/feedFollows.js";
import { truncateFeeds } from "src/lib/db/queries/feeds.js";
import { truncateUsers } from "src/lib/db/queries/users.js";

export async function handlerReset(cmdName: string, ...args: string[]) {
    const users = await truncateUsers();
    const feeds = await truncateFeeds();
    const feedFollows = await truncateFeedFollows();

    if (!users || !feeds || !feedFollows) {
        throw new Error("Failed truncating tables");
    }

    console.log("Successfully truncated tables");
}