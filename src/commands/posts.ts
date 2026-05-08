import { getPostsForUser } from "src/lib/db/queries/posts.js";
import { User } from "src/schema.js";

export async function handlerBrowse(cmdName: string, user: User, ...args: string[]) {
    const parsedLimit = parseInt(args[0]);
    const limit = isNaN(parsedLimit) ? undefined : parsedLimit;
    const posts = await getPostsForUser(user, limit);

    if (posts.length === 0) {
        console.log(`No posts for user: ${user.name}`);
    }

    console.log(`Posts for user: ${user.name}`);

    for (const post of posts) {
        console.log("-Post-");
        console.log(`ID: ${post.id}`)
        console.log(`Created At: ${post.createdAt}`)
        console.log(`Updated At: ${post.updatedAt}`)
        console.log(`Link: ${post.url}`)
        console.log(`Title: ${post.title}`)
        console.log(`Published At: ${post.publishedAt}`)
        console.log(`Description: ${post.description}`)
        console.log(`Feed ID: ${post.feedId}`)
        console.log("------");
    }
}