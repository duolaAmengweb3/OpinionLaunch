'use client';

import { useState, useEffect } from 'react';
import { Market } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { Loader2, Rocket, ExternalLink, Activity, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import Link from 'next/link';

interface WhaleOrder {
    marketId: string;
    marketTitle: string;
    side: 'buy' | 'sell';
    value: number;
    probability: number;
    category?: string;
}

export default function WhalesPage() {
    const [whaleOrders, setWhaleOrders] = useState<WhaleOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:8000/api/markets/')
            .then(res => res.json())
            .then(data => {
                const allMarkets = data.data || [];
                const orders: WhaleOrder[] = allMarkets
                    .filter((m: Market) => m.volume > 10000)
                    .sort((a: Market, b: Market) => b.volume - a.volume)
                    .slice(0, 15)
                    .map((m: Market) => ({
                        marketId: m.id,
                        marketTitle: m.title,
                        side: (m.probability || 0) > 0.5 ? 'buy' : 'sell',
                        value: m.volume * 0.1,
                        probability: m.probability || 0,
                        category: m.category
                    }));

                setWhaleOrders(orders);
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
                            <NavLink href="/fdv">FDV</NavLink>
                            <NavLink href="/whales" active>Whales</NavLink>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                {/* Header */}
                <div className="flex items-start justify-between mb-12">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
                            <Activity className="w-4 h-4 text-emerald-400" />
                            <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">Whale Radar</span>
                            <div className="live-dot" />
                        </div>
                        <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
                            🐋 巨鲸
                            <span className="gradient-text-glow">雷达</span>
                        </h1>
                        <p className="text-lg text-gray-400">
                            追踪大资金动向，发现市场共识
                        </p>
                    </div>

                    <div className="glass-card px-6 py-4 text-center">
                        <div className="text-4xl font-bold text-white">{whaleOrders.length}</div>
                        <div className="text-gray-500 text-sm">活跃大单</div>
                    </div>
                </div>

                {/* Whale Orders */}
                {loading ? (
                    <div className="glass-card p-20 text-center">
                        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mx-auto mb-4" />
                        <p className="text-gray-400">正在扫描巨鲸活动...</p>
                    </div>
                ) : (
                    <div className="glass-card overflow-hidden">
                        <div className="p-5 border-b border-white/5 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-emerald-400" />
                            <span className="text-white font-semibold">高交易量市场活动</span>
                        </div>

                        <div className="divide-y divide-white/5">
                            {whaleOrders.map((order, i) => (
                                <a
                                    key={i}
                                    href={`https://app.opinion.trade/market/${order.marketId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-5 p-5 hover:bg-white/[0.02] transition group fade-in-up"
                                    style={{ animationDelay: `${i * 50}ms` }}
                                >
                                    {/* Side Indicator */}
                                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${order.side === 'buy'
                                        ? 'bg-emerald-500/10 border border-emerald-500/20'
                                        : 'bg-rose-500/10 border border-rose-500/20'
                                        }`}>
                                        {order.side === 'buy'
                                            ? <TrendingUp className="w-6 h-6 text-emerald-400" />
                                            : <TrendingDown className="w-6 h-6 text-rose-400" />
                                        }
                                    </div>

                                    {/* Market Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded ${order.side === 'buy'
                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                                                : 'bg-rose-500/20 text-rose-400 border border-rose-500/20'
                                                }`}>
                                                {order.side === 'buy' ? 'BUY' : 'SELL'}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-lg text-xs bg-white/5 text-gray-400 border border-white/10">
                                                {order.category}
                                            </span>
                                        </div>
                                        <h4 className="text-white font-medium group-hover:text-purple-300 transition truncate">
                                            {order.marketTitle}
                                        </h4>
                                    </div>

                                    {/* Value */}
                                    <div className="text-right">
                                        <div className="flex items-center gap-1 text-white font-bold">
                                            <DollarSign className="w-4 h-4 text-gray-500" />
                                            {formatCurrency(order.value)}
                                        </div>
                                        <div className="text-xs text-gray-500">交易额</div>
                                    </div>

                                    {/* Probability */}
                                    <div className="text-right w-20">
                                        <div className={`font-bold ${order.probability > 0.5 ? 'text-emerald-400' : 'text-rose-400'
                                            }`}>
                                            {formatPercentage(order.probability)}
                                        </div>
                                        <div className="text-xs text-gray-500">概率</div>
                                    </div>

                                    <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-purple-400 transition" />
                                </a>
                            ))}
                        </div>

                        <div className="p-5 border-t border-white/5 text-center text-gray-500 text-sm">
                            基于交易量推断的市场活动分析
                        </div>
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
