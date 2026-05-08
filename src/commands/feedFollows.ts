import { getFeedFollowsForUser } from "src/lib/db/queries/feedFollows.js";
import { User } from "src/schema.js";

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