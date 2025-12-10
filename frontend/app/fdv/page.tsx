'use client';

import { useState, useEffect } from 'react';
import { Market } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { TrendingUp, Loader2, Rocket, ExternalLink, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function FDVPage() {
    const [markets, setMarkets] = useState<Market[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:8000/api/markets/')
            .then(res => res.json())
            .then(data => {
                const fdvMarkets = (data.data || []).filter((m: Market) =>
                    m.title.toLowerCase().includes('fdv') ||
                    m.title.toLowerCase().includes('market cap') ||
                    m.title.toLowerCase().includes('billion') ||
                    m.title.toLowerCase().includes('$')
                );
                setMarkets(fdvMarkets);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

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
                        <Link href="/" className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg shadow-purple-500/25">
                                <img src="/logo.png" alt="OpinionLaunch" className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-white tracking-tight">OpinionLaunch</h1>
                                <p className="text-xs text-gray-500 font-medium">Token Launch Intelligence</p>
                            </div>
                        </Link>

                        <div className="flex items-center gap-1">
                            <NavLink href="/">Dashboard</NavLink>
                            <NavLink href="/calendar">Calendar</NavLink>
                            <NavLink href="/projects">Projects</NavLink>
                            <NavLink href="/fdv" active>FDV</NavLink>
                            <NavLink href="/whales">Whales</NavLink>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                {/* Header */}
                <div className="mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 mb-6">
                        <BarChart3 className="w-4 h-4 text-purple-400" />
                        <span className="text-purple-400 text-xs font-semibold uppercase tracking-wider">FDV Tracker</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
                        FDV
                        <span className="gradient-text-glow"> 追踪器</span>
                    </h1>
                    <p className="text-lg text-gray-400 max-w-2xl">
                        追踪市场对各项目 FDV (完全稀释估值) 的预期分布
                    </p>
                </div>

                {/* FDV Markets */}
                {loading ? (
                    <div className="glass-card p-20 text-center">
                        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
                        <p className="text-gray-400">正在获取 FDV 数据...</p>
                    </div>
                ) : markets.length === 0 ? (
                    <div className="glass-card p-20 text-center">
                        <BarChart3 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-500">暂无 FDV 相关市场数据</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {markets.map((market, i) => (
                            <FDVCard key={market.id} market={market} index={i} />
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

function FDVCard({ market, index }: { market: Market; index: number }) {
    const outcomes = market.outcomes || [];
    const maxProb = Math.max(...outcomes.map(o => o.price || 0), market.probability || 0);

    return (
        <div className="glass-card p-6 fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
            <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                    <a
                        href={`https://app.opinion.trade/market/${market.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xl font-bold text-white hover:text-purple-300 transition flex items-center gap-2 group"
                    >
                        {market.title}
                        <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100" />
                    </a>
                    <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            {formatCurrency(market.volume)}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10">{market.category}</span>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-3xl font-bold gradient-text">{formatPercentage(maxProb)}</div>
                    <div className="text-xs text-gray-500 mt-1">最高概率</div>
                </div>
            </div>

            {/* FDV Distribution */}
            {outcomes.length > 0 ? (
                <div className="space-y-3">
                    {outcomes.map((outcome, i) => (
                        <div key={i} className="flex items-center gap-4">
                            <div className="w-32 text-sm text-gray-400 truncate font-medium">{outcome.title}</div>
                            <div className="flex-1 h-8 bg-white/5 rounded-lg overflow-hidden relative">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg transition-all"
                                    style={{ width: `${Math.max((outcome.price || 0) * 100, 3)}%` }}
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-white">
                                    {formatPercentage(outcome.price || 0)}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex items-center gap-4">
                    <div className="w-32 text-sm text-gray-400 font-medium">YES</div>
                    <div className="flex-1 h-8 bg-white/5 rounded-lg overflow-hidden relative">
                        <div
                            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg transition-all"
                            style={{ width: `${Math.max((market.probability || 0) * 100, 3)}%` }}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-white">
                            {formatPercentage(market.probability || 0)}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
