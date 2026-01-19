import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
        return NextResponse.json({ results: [] });
    }

    const results = [];

    // 1. Google Suggestions
    try {
        const googleRes = await fetch(`http://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(query)}`);
        if (googleRes.ok) {
            const data = await googleRes.json();
            // Google format: ["query", ["suggestion1", "suggestion2", ...], ...]
            if (Array.isArray(data) && data[1]) {
                data[1].forEach(item => {
                    results.push({ keyword: item, source: 'google' });
                });
            }
        }
    } catch (error) {
        console.error('Google fetch error:', error);
    }

    // 2. Etsy Suggestions (Attempt)
    // We use a common internal API endpoint often accessible.
    try {
        // This is a common endpoint format for etsy's frontend. 
        // Note: This might require specific headers or might be rate limited.
        const etsyRes = await fetch(`https://www.etsy.com/suggestions_ajax.php?search_query=${encodeURIComponent(query)}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        if (etsyRes.ok) {
            // Etsy often returns JSON or HTML. validation needed.
            // If this fails, we just don't return etsy results.
            const text = await etsyRes.text();
            try {
                const data = JSON.parse(text);
                // Expected format often: { results: [ { term: "..." }, ... ] }
                if (data && data.results) {
                    data.results.forEach(item => {
                        results.push({ keyword: item.term || item, source: 'etsy' });
                    });
                }
            } catch (e) {
                // Parsing error, ignore
            }
        }
    } catch (error) {
        console.error('Etsy fetch error:', error);
    }

    // Remove duplicates
    const uniqueResults = [];
    const seen = new Set();

    for (const item of results) {
        if (!seen.has(item.keyword.toLowerCase())) {
            seen.add(item.keyword.toLowerCase());
            uniqueResults.push(item);
        }
    }

    return NextResponse.json({ results: uniqueResults });
}
