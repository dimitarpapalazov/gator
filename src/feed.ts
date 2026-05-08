import { XMLParser } from "fast-xml-parser"

export async function fetchFeed(feedUrl: string) {
    try {
        const data = await fetchData(feedUrl);
        const parser = new XMLParser({ processEntities: false });
        const parsed = parser.parse(data);
        const channel = extractChannelField(parsed.rss);
        const metadata = extractMetadata(channel);
        const item = extractFeedItems(channel);

        return {
            channel: {
                ...metadata,
                item
            }
        };
    } catch (e) {
        console.error("Failed fetching data from url:", feedUrl, e);
    }
};

function extractFeedItems(data: Partial<RSSChannel>) {
    const items: RSSItem[] = [];

    if (Array.isArray(data.item)) {
        for (const i of data.item) {
            const extracted = extractRSSItem(i);

            if (extracted) {
                items.push(extracted);
            }
        }
    }

    if (!Array.isArray(data.item) && typeof data.item == "object") {
        const extracted = extractRSSItem(data.item);

        if (extracted) {
            items.push(extracted);
        }
    }

    return items;
}

function extractRSSItem(data: Partial<RSSItem>) {
    if (!data.title || !data.link || !data.description || !data.pubDate) {
        return undefined;
    }

    return {
        title: data.title,
        link: data.link,
        description: data.description,
        pubDate: data.pubDate,
    }
}

function extractMetadata(data: Partial<RSSChannel>) {
    if (typeof data.description != "string") {
        throw new Error("description metadata not found");
    }

    if (typeof data.link != "string") {
        throw new Error("link metadata not found");
    }

    if (typeof data.title != "string") {
        throw new Error("title metadata not found");
    }

    return {
        description: data.description,
        link: data.link,
        title: data.title,
    };
}

function extractChannelField(data: Partial<RSSFeed>): Partial<RSSChannel> {
    if (!data.channel) {
        throw new Error("channel field not found");
    }

    return data.channel;
}

async function fetchData(feedUrl: string) {
    const response = await fetch(feedUrl, { headers: { "User-Agent": "gator" } });
    const data = response.text();
    return data;
}

type RSSFeed = {
    channel: RSSChannel
};

type RSSChannel = {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
};

type RSSItem = {
    title: string;
    link: string;
    description: string;
    pubDate: string;
};
