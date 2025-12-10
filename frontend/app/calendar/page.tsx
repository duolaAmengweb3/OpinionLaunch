'use client';

import { useState, useEffect } from 'react';
import { Market } from '@/types';
import { formatPercentage, formatCurrency } from '@/lib/utils';
import { Calendar as CalendarIcon, Clock, Loader2, Rocket, ExternalLink, DollarSign, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function CalendarPage() {
    const [markets, setMarkets] = useState<Market[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:8000/api/markets/')
            .then(res => res.json())
            .then(data => {
                const sorted = (data.data || [])
                    .filter((m: Market) => m.expire_time)
                    .sort((a: Market, b: Market) =>
                        new Date(a.expire_time || '').getTime() - new Date(b.expire_time || '').getTime()
                    );
                setMarkets(sorted);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const groupedMarkets = markets.reduce((acc, market) => {
        if (!market.expire_time) return acc;
        const date = new Date(market.expire_time);
        const key = date.toLocaleString('zh-CN', { month: 'long', year: 'numeric' });
        if (!acc[key]) acc[key] = [];
        acc[key].push(market);
        return acc;
    }, {} as Record<string, Market[]>);

    return (
        <main className="min-h-screen relative overflow-hidden">
            {/* Animated Background */}
            <div className="fixed inset-0 bg-[#050510]">
                <div className="grid-bg" />
                <div className="glow-orb glow-orb-1" />
                <div className="glow-orb glow-orb-2" />
                <div className="noise-overlay" />
            </div>

            {/* Navigation */}
            <nav className="relative z-50 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-4 group">
                            <div className="relative">
                                <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg shadow-purple-500/25">
                                    <img src="/logo.png" alt="OpinionLaunch" className="w-full h-full object-cover" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-white tracking-tight">OpinionLaunch</h1>
                                <p className="text-xs text-gray-500 font-medium">Token Launch Intelligence</p>
                            </div>
                        </Link>

                        <div className="flex items-center gap-1">
                            <NavLink href="/">Dashboard</NavLink>
                            <NavLink href="/calendar" active>Calendar</NavLink>
                            <NavLink href="/projects">Projects</NavLink>
                            <NavLink href="/fdv">FDV</NavLink>
                            <NavLink href="/whales">Whales</NavLink>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="relative z-10 max-w-5xl mx-auto px-6 py-10">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6">
                        <CalendarIcon className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-400 text-xs font-semibold uppercase tracking-wider">Event Timeline</span>
                    </div>
                    <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight">
                        发币
                        <span className="gradient-text-glow">日历</span>
                    </h1>
                    <p className="text-lg text-gray-400 max-w-xl mx-auto">
                        不错过任何重要的 TGE、空投快照和发币事件
                    </p>
                </div>

                {/* Timeline */}
                {loading ? (
                    <div className="glass-card p-20 text-center">
                        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
                        <p className="text-gray-400">正在获取事件数据...</p>
                    </div>
                ) : Object.keys(groupedMarkets).length === 0 ? (
                    <div className="glass-card p-20 text-center">
                        <CalendarIcon className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-500">暂无带有时间信息的发币事件</p>
                    </div>
                ) : (
                    <div className="relative">
                        {/* Timeline Line */}
                        <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-purple-500 via-blue-500 to-transparent" />

                        {Object.entries(groupedMarkets).map(([month, items], groupIndex) => (
                            <div key={month} className="mb-12 relative fade-in-up" style={{ animationDelay: `${groupIndex * 100}ms` }}>
                                {/* Month Label */}
                                <div className="flex items-center mb-6 ml-8">
                                    <div className="absolute left-6 w-4 h-4 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 border-4 border-[#050510] shadow-lg shadow-purple-500/50" />
                                    <span className="ml-8 px-4 py-1.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full text-sm font-bold shadow-lg shadow-purple-500/25">
                                        {month}
                                    </span>
                                </div>

                                {/* Events */}
                                <div className="space-y-4 ml-16">
                                    {items.map((market, i) => (
                                        <Link
                                            key={market.id}
                                            href={`/projects/${market.id}`}
                                            className="block glass-card p-5 group fade-in-up"
                                            style={{ animationDelay: `${(groupIndex * items.length + i) * 50}ms` }}
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-mono text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
                                                        {new Date(market.expire_time!).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                                                    </span>
                                                    <span className="px-2 py-1 rounded-lg text-xs bg-white/5 text-gray-400 border border-white/10">
                                                        {market.category}
                                                    </span>
                                                </div>
                                                <div className={`px-3 py-1.5 rounded-lg font-bold text-sm ${(market.probability || 0) >= 0.7 ? 'prob-badge-high' :
                                                    (market.probability || 0) >= 0.4 ? 'prob-badge-medium' : 'prob-badge-low'
                                                    }`}>
                                                    {formatPercentage(market.probability || 0)}
                                                </div>
                                            </div>

                                            <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-purple-300 transition">
                                                {market.title}
                                            </h3>

                                            {market.top_outcome && (
                                                <p className="text-sm text-purple-400 mb-3">→ {market.top_outcome}</p>
                                            )}

                                            <div className="flex items-center justify-between text-xs text-gray-500">
                                                <div className="flex items-center gap-4">
                                                    <span className="flex items-center gap-1">
                                                        <DollarSign className="w-3 h-3" />
                                                        {formatCurrency(market.volume)}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        截止日期
                                                    </span>
                                                </div>
                                                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 text-purple-400 transition" />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

function NavLink({ href, children, active }: { href: string; children: React.ReactNode; active?: boolean }) {
    return (
        <Link
            href={href}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${active
                ? 'bg-white/10 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
        >
            {children}
        </Link>
    );
}
