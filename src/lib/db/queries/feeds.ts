import { feeds } from "src/schema.js";
import { db } from "../index.js";
import { eq } from "drizzle-orm";

export async function createFeed(name: string, url: string) {
    const [result] = await db.insert(feeds).values({ name, url }).returning();
    return result;
}

export async function getFeeds() {
    const result = await db.select().from(feeds);
    return result;
}

export async function getFeedByUrl(url: string) {
    const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
    return result;
}

export async function truncateFeeds() {
    try {
        await db.delete(feeds).returning();
    } catch (e) {
        console.error(e);
        return false;
    }

    return true;
}