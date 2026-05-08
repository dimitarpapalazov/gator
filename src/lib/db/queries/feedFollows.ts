import { Feed, feedFollows, feeds, User, users } from "src/schema.js";
import { db } from "../index.js";
import { and, eq } from "drizzle-orm";

export async function createFeedFollow(feedId: string, userId: string) {
    const [created] = await db.insert(feedFollows).values({ feedId, userId }).returning();
    const [result] = await db.select()
        .from(feedFollows)
        .innerJoin(users, eq(users.id, feedFollows.userId))
        .innerJoin(feeds, eq(feeds.id, feedFollows.feedId))
        .where(eq(feedFollows.id, created.id));
    return result;
}

export async function getFeedFollowsForUser(user: User) {
    const result = await db.select()
        .from(feedFollows)
        .innerJoin(users, eq(users.id, feedFollows.userId))
        .innerJoin(feeds, eq(feeds.id, feedFollows.feedId))
        .where(eq(feedFollows.userId, user.id));
    return result;
}

export async function getFeedFollowsForFeed(feed: Feed) {
    const result = await db.select()
        .from(feedFollows)
        .innerJoin(users, eq(users.id, feedFollows.userId))
        .innerJoin(feeds, eq(feeds.id, feedFollows.feedId))
        .where(eq(feedFollows.feedId, feed.id));
    return result;
}

export async function deleteFeedFollow(feed: Feed, user: User) {
    try {
        await db.delete(feedFollows).where(and(eq(feedFollows.userId, user.id), eq(feedFollows.feedId, feed.id)));
    } catch (e) {
        console.error(e);
        return false;
    }

    return true;
}

export async function truncateFeedFollows() {
    try {
        await db.delete(feedFollows).returning();
    } catch (e) {
        console.error(e);
        return false;
    }

    return true;
}