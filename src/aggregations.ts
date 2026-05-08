import { fetchFeed } from "./feed.js";
import { getNextFeedToFetch, markFeedFetched } from "./lib/db/queries/feeds.js";
import { createPost } from "./lib/db/queries/posts.js";

export async function scrapeFeeds() {
    const feed = await getNextFeedToFetch();

    if (!feed) {
        throw new Error("No feeds to fetch");
    }

    const marked = await markFeedFetched(feed.id);

    if (!marked) {
        throw new Error("Failed marking feed as fetched");
    }

    const fetched = await fetchFeed(feed.url);

    if (!fetched) {
        console.log("Nothing was fetched on url:", feed.url);
        return;
    }

    for (const item of fetched.channel.item) {
        const parsedDate = new Date(item.pubDate);
        const publishedAt = isNaN(parsedDate.getTime()) ? undefined : parsedDate;
        const post = await createPost(item.title, item.link, item.description, feed.id, publishedAt);
        console.log(`Created new post: ${post.url}`);
    }
}