'use client';

import { useEffect, useState } from 'react';
import { Market, DashboardStats } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import {
    Rocket, TrendingUp, Gift, RefreshCw, Loader2, ExternalLink,
    Activity, ChevronRight, Sparkles, Zap, Target
} from 'lucide-react';
import Link from 'next/link';

const API_BASE = 'http://localhost:8000/api/markets';

export default function Home() {
    const [markets, setMarkets] = useState<Market[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [stats, setStats] = useState<DashboardStats>({
        totalMarkets: 0,
        totalVolume: 0,
        activeProjects: 0
    });

    const fetchData = async (forceRefresh = false) => {
        try {
            if (forceRefresh) setIsRefreshing(true);
            const endpoint = forceRefresh ? `${API_BASE}/refresh` : API_BASE;
            const res = await fetch(endpoint);
            if (!res.ok) throw new Error('API连接失败');
            const data = await res.json();

            setMarkets(data.data);
            const totalVol = data.data.reduce((acc: number, m: Market) => acc + m.volume, 0);
            const withPrices = data.data.filter((m: Market) => (m.probability || 0) > 0).length;
            setStats({
                totalMarkets: data.count,
                totalVolume: totalVol,
                activeProjects: withPrices
            });
            setLoading(false);
            setIsRefreshing(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const hotLaunches = markets.filter(m => (m.probability || 0) > 0.5).slice(0, 5);

    return (
        <main className="min-h-screen relative overflow-hidden">
            {/* Animated Background */}
            <div className="fixed inset-0 bg-[#050510]">
                <div className="grid-bg" />
                <div className="glow-orb glow-orb-1" />
                <div className="glow-orb glow-orb-2" />
                <div className="glow-orb glow-orb-3" />
                <div className="noise-overlay" />
            </div>

            {/* Navigation */}
            <nav className="relative z-50 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-4 group">
                            <div className="relative">
                                <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg shadow-purple-500/25 group-hover:shadow-purple-500/40 transition-shadow">
                                    <img src="/logo.png" alt="OpinionLaunch" className="w-full h-full object-cover" />
                                </div>
                                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-30 blur-lg transition-opacity" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-white tracking-tight">OpinionLaunch</h1>
                                <p className="text-xs text-gray-500 font-medium">Token Launch Intelligence</p>
                            </div>
                        </Link>

                        <div className="flex items-center gap-1">
                            <NavLink href="/" active>Dashboard</NavLink>
                            <NavLink href="/calendar">Calendar</NavLink>
                            <NavLink href="/projects">Projects</NavLink>
                            <NavLink href="/fdv">FDV</NavLink>
                            <NavLink href="/whales">Whales</NavLink>
                        </div>

                        <button
                            onClick={() => fetchData(true)}
                            disabled={isRefreshing}
                            className="btn-premium flex items-center gap-2 text-sm"
                        >
                            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            <span className="relative z-10">{isRefreshing ? '刷新中...' : '刷新数据'}</span>
                        </button>
                    </div>
                </div>
            </nav>

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                {/* Hero Section */}
                <div className="mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 mb-6">
                        <div className="live-dot" />
                        <span className="text-purple-400 text-xs font-semibold uppercase tracking-wider">Live Data</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 tracking-tight">
                        Token Launch
                        <span className="gradient-text-glow"> Radar</span>
                    </h1>
                    <p className="text-lg text-gray-400 max-w-2xl leading-relaxed">
                        基于 Opinion 预测市场数据的<span className="text-white font-medium">代币发行情报平台</span>。
                        追踪发币概率、FDV 预期与空投机会。
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                    <StatsCard
                        title="活跃市场"
                        value={stats.totalMarkets}
                        suffix="个"
                        icon={<Target />}
                        color="blue"
                    />
                    <StatsCard
                        title="总交易量"
                        value={formatCurrency(stats.totalVolume)}
                        icon={<TrendingUp />}
                        color="purple"
                    />
                    <StatsCard
                        title="有效数据"
                        value={stats.activeProjects}
                        suffix="个"
                        icon={<Zap />}
                        color="cyan"
                    />
                </div>

                {/* Hot Launches */}
                {hotLaunches.length > 0 && (
                    <section className="mb-16">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/10 border border-orange-500/20">
                                <Sparkles className="w-5 h-5 text-orange-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-white">热门发币预测</h2>
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-500/10 border border-red-500/20">
                                <div className="live-dot" style={{ background: '#ef4444' }} />
                                <span className="text-red-400 text-xs font-bold">LIVE</span>
                            </div>
                        </div>

                        <div className="flex gap-5 overflow-x-auto pb-4 -mx-2 px-2 scrollbar-hide">
                            {hotLaunches.map((market, i) => (
                                <HotCard key={market.id} market={market} index={i} />
                            ))}
                        </div>
                    </section>
                )}

                {/* All Markets Section */}
                <section>
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/10 border border-blue-500/20">
                                <Activity className="w-5 h-5 text-blue-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-white">全部预测市场</h2>
                        </div>
                        <Link href="/projects" className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition group">
                            查看全部
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="glass-card p-20 text-center">
                            <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
                            <p className="text-gray-400">正在获取市场数据...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {markets.map((market, i) => (
                                <MarketCard key={market.id} market={market} index={i} />
                            ))}
                        </div>
                    )}
                </section>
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

function StatsCard({ title, value, suffix, icon, color }: {
    title: string;
    value: string | number;
    suffix?: string;
    icon: React.ReactNode;
    color: 'blue' | 'purple' | 'cyan'
}) {
    const colors = {
        blue: 'from-blue-500/20 to-blue-600/5 border-blue-500/20 shadow-blue-500/10',
        purple: 'from-purple-500/20 to-purple-600/5 border-purple-500/20 shadow-purple-500/10',
        cyan: 'from-cyan-500/20 to-cyan-600/5 border-cyan-500/20 shadow-cyan-500/10'
    };
    const iconColors = {
        blue: 'text-blue-400',
        purple: 'text-purple-400',
        cyan: 'text-cyan-400'
    };

    return (
        <div className={`glass-card animated-border p-6 bg-gradient-to-br ${colors[color]} shadow-lg`}>
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-white/5 ${iconColors[color]}`}>
                    {icon}
                </div>
            </div>
            <p className="text-gray-400 text-sm mb-1">{title}</p>
            <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white count-up">{value}</span>
                {suffix && <span className="text-gray-500 text-lg">{suffix}</span>}
            </div>
        </div>
    );
}

function HotCard({ market, index }: { market: Market; index: number }) {
    const prob = market.probability || 0;

    return (
        <a
            href={`https://app.opinion.trade/market/${market.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 w-80 glass-card shimmer p-6 group fade-in-up"
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="flex justify-between items-start mb-4">
                <div className={`px-3 py-1.5 rounded-lg font-bold text-sm ${prob >= 0.7 ? 'prob-badge-high' : prob >= 0.4 ? 'prob-badge-medium' : 'prob-badge-low'
                    }`}>
                    {formatPercentage(prob)}
                </div>
                <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-purple-400 transition" />
            </div>
            <h3 className="text-white font-semibold mb-3 line-clamp-2 group-hover:text-purple-300 transition">
                {market.title}
            </h3>
            <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {formatCurrency(market.volume)}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">{market.category}</span>
            </div>
        </a>
    );
}

function MarketCard({ market, index }: { market: Market; index: number }) {
    const prob = market.probability || 0;

    const getProbClass = () => {
        if (prob >= 0.7) return 'prob-badge-high';
        if (prob >= 0.4) return 'prob-badge-medium';
        return 'prob-badge-low';
    };

    const getBarColor = () => {
        if (prob >= 0.7) return 'bg-gradient-to-r from-emerald-500 to-emerald-400';
        if (prob >= 0.4) return 'bg-gradient-to-r from-amber-500 to-amber-400';
        return 'bg-gradient-to-r from-rose-500 to-rose-400';
    };

    return (
        <a
            href={`https://app.opinion.trade/market/${market.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card p-5 group fade-in-up"
            style={{ animationDelay: `${index * 50}ms` }}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1 pr-3">
                    <h3 className="text-white font-semibold line-clamp-2 group-hover:text-purple-300 transition mb-2">
                        {market.title}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-xs bg-white/5 text-gray-400 border border-white/10">
                            {market.category || 'Other'}
                        </span>
                        <span className="text-xs text-gray-600">
                            {market.is_binary ? '二元' : '多选'}
                        </span>
                    </div>
                </div>

                <div className={`px-3 py-1.5 rounded-lg font-bold text-sm ${getProbClass()}`}>
                    {formatPercentage(prob)}
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${getBarColor()}`}
                        style={{ width: `${Math.max(prob * 100, 3)}%` }}
                    />
                </div>
            </div>

            {/* Top Outcome */}
            {market.top_outcome && (
                <div className="mb-4 px-3 py-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                    <span className="text-xs text-purple-400">最高概率选项</span>
                    <p className="text-white text-sm font-medium truncate">{market.top_outcome}</p>
                </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {formatCurrency(market.volume)}
                </span>
                <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 text-purple-400 transition" />
            </div>
        </a>
    );
}
