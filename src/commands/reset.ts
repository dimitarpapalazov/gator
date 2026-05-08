import { truncateFeedFollows } from "src/lib/db/queries/feedFollows.js";
import { truncateFeeds } from "src/lib/db/queries/feeds.js";
import { truncatePosts } from "src/lib/db/queries/posts.js";
import { truncateUsers } from "src/lib/db/queries/users.js";

export async function handlerReset(cmdName: string, ...args: string[]) {
    const users = await truncateUsers();
    const feeds = await truncateFeeds();
    const feedFollows = await truncateFeedFollows();
    const posts = await truncatePosts();

    if (!users || !feeds || !feedFollows || !posts) {
        throw new Error("Failed truncating tables");
    }

    console.log("Successfully truncated tables");
}