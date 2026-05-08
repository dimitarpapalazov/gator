import { fetchFeed } from "./feed.js";
import { getNextFeedToFetch, markFeedFetched } from "./lib/db/queries/feeds.js";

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
        console.log(item.title);
    }
}