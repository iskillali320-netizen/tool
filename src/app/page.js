"use client";

import { useState } from 'react';

export default function Home() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        minWords: 0,
        maxWords: 10,
        include: '',
        exclude: ''
    });
    const [copied, setCopied] = useState(false);

    const fetchKeywords = async (e) => {
        e.preventDefault();
        if (!query) return;

        setLoading(true);
        setResults([]);
        try {
            const res = await fetch(`/api/suggest?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            setResults(data.results || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredResults = results.filter(item => {
        const wordCount = item.keyword.split(' ').length;
        const includeMatch = filters.include ? item.keyword.toLowerCase().includes(filters.include.toLowerCase()) : true;
        const excludeMatch = filters.exclude ? !item.keyword.toLowerCase().includes(filters.exclude.toLowerCase()) : true;

        return (
            wordCount >= filters.minWords &&
            (filters.maxWords === 0 || wordCount <= filters.maxWords) &&
            includeMatch &&
            excludeMatch
        );
    });

    const copyToClipboard = () => {
        const text = filteredResults.map(r => r.keyword).join('\n');
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const downloadCSV = () => {
        const headers = ['Keyword', 'Source', 'Length'];
        const rows = filteredResults.map(r => [r.keyword, r.source, r.keyword.length]);
        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `keywords_${query}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <main className="container" style={{ paddingTop: '80px', paddingBottom: '80px' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '10px', letterSpacing: '-1px' }}>
                    Keyword<span style={{ color: 'var(--primary)' }}>Hunter</span>
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>
                    Free API-less Keyword Research Tool for <span style={{ color: '#fff' }}>Etsy</span> & <span style={{ color: '#fff' }}>Google</span>
                </p>
            </div>

            {/* Search Section */}
            <div className="glass-panel" style={{ padding: '30px', marginBottom: '40px' }}>
                <form onSubmit={fetchKeywords}>
                    <div className="input-group">
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Enter a seed keyword (e.g. 'handmade jewelry')"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary" style={{ marginLeft: '15px', padding: '0 40px' }}>
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>
                </form>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px' }}>

                {/* Sidebar Filters */}
                <div className="glass-panel" style={{ padding: '25px', height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>Filters</h3>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Include Keyword</label>
                        <input
                            type="text"
                            className="input-field"
                            style={{ fontSize: '0.95rem', padding: '10px' }}
                            placeholder="e.g. vintage"
                            value={filters.include}
                            onChange={e => setFilters({ ...filters, include: e.target.value })}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Exclude Keyword</label>
                        <input
                            type="text"
                            className="input-field"
                            style={{ fontSize: '0.95rem', padding: '10px' }}
                            placeholder="e.g. free"
                            value={filters.exclude}
                            onChange={e => setFilters({ ...filters, exclude: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Min Words</label>
                            <input
                                type="number"
                                className="input-field"
                                style={{ fontSize: '0.95rem', padding: '10px' }}
                                value={filters.minWords}
                                onChange={e => setFilters({ ...filters, minWords: parseInt(e.target.value) || 0 })}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Max Words</label>
                            <input
                                type="number"
                                className="input-field"
                                style={{ fontSize: '0.95rem', padding: '10px' }}
                                value={filters.maxWords}
                                onChange={e => setFilters({ ...filters, maxWords: parseInt(e.target.value) || 0 })}
                            />
                        </div>
                    </div>
                </div>

                {/* Results Area */}
                <div className="glass-panel" style={{ padding: '25px', minHeight: '400px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ fontSize: '1.2rem' }}>
                            Results <span style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: '400' }}>({filteredResults.length} found)</span>
                        </h3>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                className="btn btn-outline"
                                onClick={copyToClipboard}
                                style={{ fontSize: '0.9rem', padding: '8px 16px' }}
                                disabled={filteredResults.length === 0}
                            >
                                {copied ? 'Copied!' : 'Copy All'}
                            </button>
                            <button
                                className="btn btn-outline"
                                onClick={downloadCSV}
                                style={{ fontSize: '0.9rem', padding: '8px 16px' }}
                                disabled={filteredResults.length === 0}
                            >
                                Export CSV
                            </button>
                        </div>
                    </div>

                    {filteredResults.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {filteredResults.map((item, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '12px 16px',
                                        background: 'rgba(255,255,255,0.02)',
                                        borderRadius: '8px',
                                        border: '1px solid transparent'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}
                                >
                                    <span style={{ fontWeight: '500' }}>{item.keyword}</span>
                                    <div>
                                        {item.source === 'google' && <span className="badge badge-google">Google</span>}
                                        {item.source === 'etsy' && <span className="badge badge-etsy">Etsy</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                            {loading ? 'Hunting for keywords...' : 'Enter a keyword to start research'}
                        </div>
                    )}
                </div>

            </div>
        </main>
    );
}
