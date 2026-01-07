import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_"
});

// Maps for category detection
const CATEGORY_KEYWORDS: Record<string, string[]> = {
    Politics: ['politics', 'rajniti', 'government', 'metropolitan', 'minister', 'party', 'leader', 'राजनीति'],
    Business: ['business', 'economy', 'finance', 'market', 'share', 'bank', 'gold', 'price', 'arthatantra', 'bajar', 'lagani', 'अर्थतन्त्र', 'business-news'],
    Society: ['society', 'samaj', 'social', 'community', 'development', 'samaaj', 'समाज'],
    International: ['international', 'world', 'global', 'foreign', 'bishwa', 'antarashtriya', 'विश्व'],
    Health: ['health', 'swasthya', 'medical', 'hospital', 'doctor', 'disease', 'कोरोना', 'स्वास्थ्य', 'lifestyles'],
    Sports: ['sports', 'khel', 'cricket', 'football', 'league', 'cup', 'khelkud', 'खेलकुद'],
    Entertainment: ['entertainment', 'movie', 'film', 'music', 'cinema', 'actor', 'song', 'manoranjan', 'celebrity', 'मनोरञ्जन'],
    Tech: ['tech', 'technology', 'sci-tech', 'digital', 'ai', 'cyber', 'prabidhi', 'gadget', 'सूचना प्रविधि'],
    Opinion: ['opinion', 'vichar', 'article', 'editorial', 'blog', 'column', 'विचार'],
    Migration: ['migration', 'remittance', 'foreign employment', 'prabas', 'rojgar', 'प्रवास'],
    Gaming: ['gaming', 'esports', 'pubg', 'free fire'],
};

export interface NewsItem {
    id: string;
    title: string;
    link: string;
    date: string;
    summary: string;
    description: string;
    category: string;
}

export const fetchNews = async (lang: 'en' | 'ne' = 'en'): Promise<NewsItem[]> => {
    try {
        const url = lang === 'en'
            ? 'https://english.onlinekhabar.com/feed'
            : 'https://www.onlinekhabar.com/feed';

        const response = await fetch(url);
        const xmlText = await response.text();
        const result = parser.parse(xmlText);

        // RSS 2.0 usually has channel.item array
        // Check structure: result.rss.channel.item
        const channel = result.rss?.channel;
        const items = channel?.item || [];

        // Ensure items is an array (single item might be an object)
        const itemsArray = Array.isArray(items) ? items : [items];

        return itemsArray.map((item: any) => {
            let category = 'General';

            // Try to find category in tags like <category>
            // fast-xml-parser might handle repeated tags as array or single value
            // Normalize category: map incoming (possibly Nepali) category to English key
            let matchedCategory = 'General';
            const catToCheck = (typeof item.category === 'string' ? item.category :
                Array.isArray(item.category) ? item.category[0] : '').toLowerCase();

            // 1. Check if the category string itself matches any of our keywords
            for (const [key, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
                if (keywords.some(k => catToCheck.includes(k.toLowerCase()))) {
                    matchedCategory = key;
                    break;
                }
            }

            // 2. If no match from category tag, check title/description
            if (matchedCategory === 'General') {
                const title = item.title || '';
                const desc = item.description || '';
                const text = (title + ' ' + desc).toLowerCase();

                for (const [key, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
                    if (keywords.some(k => text.includes(k.toLowerCase()))) {
                        matchedCategory = key;
                        break;
                    }
                }
            }

            category = matchedCategory;

            // Format Date
            // pubDate is standard in RSS
            const pubDate = item.pubDate;
            const dateObj = new Date(pubDate || '');
            const dateStr = !isNaN(dateObj.getTime()) ? dateObj.toISOString().split('T')[0] : 'Today';

            // Summary cleaning (remove HTML tags if any)
            let rawText = item.description || item['content:encoded'] || '';
            // Simple regex to strip HTML tags
            rawText = rawText.replace(/<[^>]*>?/gm, '');
            // Decode HTML entities if needed (basic ones)
            rawText = rawText.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

            const cleanText = rawText.trim();

            const summaryText = cleanText.slice(0, 150) + (cleanText.length > 150 ? '...' : '');
            const descriptionText = cleanText || 'No description available.';

            return {
                id: item.guid?.['#text'] || item.guid || item.link || Math.random().toString(),
                title: item.title || 'No Title',
                link: item.link || '',
                date: dateStr,
                summary: summaryText || 'No summary available.',
                description: descriptionText,
                category: category,
            };
        });
    } catch (error) {
        console.error("Error fetching/parsing news:", error);
        return MOCK_NEWS;
    }
};

const MOCK_NEWS: NewsItem[] = [
    {
        id: '1',
        title: 'Sample News Title about Politics',
        link: 'https://google.com',
        date: '2081/03/20',
        summary: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
        description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse ornare iaculis mauris.',
        category: 'Politics',
    },
    {
        id: '2',
        title: 'Gaming Championship Announced',
        link: 'https://google.com',
        date: '2081/03/20',
        summary: 'Major gaming event happening in Kathmandu next month.',
        description: 'Major gaming event happening in Kathmandu next month with huge prize pool and international teams.',
        category: 'Gaming',
    },
    {
        id: '3',
        title: 'Market hits all time high',
        link: 'https://google.com',
        date: '2081/03/20',
        summary: 'NEPSE index surpases 3000 points as investors flock.',
        description: 'NEPSE index surpases 3000 points as investors flock to buy banking shares. The market volume reached a new record.',
        category: 'Economy',
    },
];
