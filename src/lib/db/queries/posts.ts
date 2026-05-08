import { posts, User } from "src/schema.js";
import { db } from "../index.js";
import { getFeedFollowsForUser } from "./feedFollows.js";
import { inArray } from "drizzle-orm";

export async function createPost(
    title: string,
    url: string,
    description: string,
    feedId: string,
    publishedAt?: Date
) {
    const [result] = await db.insert(posts).values({
        title,
        url,
        description,
        feedId,
        publishedAt
    }).returning();

    return result;
}

export async function getPostsForUser(user: User, limit: number = 2) {
    const feedFollows = await getFeedFollowsForUser(user);
    const feedIds = feedFollows.map(feedFollow => feedFollow.feeds.id);
    const result = await db.select()
        .from(posts)
        .where(inArray(posts.feedId, feedIds))
        .orderBy(posts.publishedAt)
        .limit(limit);
    return result;
}

export async function truncatePosts() {
    try {
        await db.delete(posts).returning();
    } catch (e) {
        console.error(e);
        return false;
    }

    return true;
}