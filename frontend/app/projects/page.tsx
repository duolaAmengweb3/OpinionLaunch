'use client';

import { useState, useEffect } from 'react';
import { Market } from '@/types';
import { formatCurrency, formatPercentage, cn } from '@/lib/utils';
import { Search, ArrowUpDown, Loader2, Rocket, ChevronRight, Filter, LayoutGrid } from 'lucide-react';
import Link from 'next/link';

export default function ProjectsPage() {
    const [markets, setMarkets] = useState<Market[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [sortConfig, setSortConfig] = useState<{ key: keyof Market; direction: 'asc' | 'desc' } | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch('http://localhost:8000/api/markets/')
            .then(res => res.json())
            .then(data => {
                setMarkets(data.data || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleSort = (key: keyof Market) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredMarkets = markets
        .filter(m => filter === 'All' || m.category === filter)
        .filter(m => m.title.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => {
            if (!sortConfig) return 0;
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];
            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
            }
            return 0;
        });

    const categories = ['All', 'L1/L2', 'DeFi', 'Infra', 'GameFi', 'Meme', 'TradFi', 'Other'];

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
                            <NavLink href="/projects" active>Projects</NavLink>
                            <NavLink href="/fdv">FDV</NavLink>
                            <NavLink href="/whales">Whales</NavLink>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4">
                            <LayoutGrid className="w-4 h-4 text-purple-400" />
                            <span className="text-purple-400 text-xs font-semibold uppercase tracking-wider">Project Library</span>
                        </div>
                        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
                            项目
                            <span className="gradient-text-glow">库</span>
                        </h1>
                        <p className="text-gray-400">探索所有潜在的发币项目与空投机会</p>
                    </div>

                    {/* Search */}
                    <div className="flex items-center gap-3 glass-card px-4 py-2.5">
                        <Search className="text-gray-500 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="搜索项目..."
                            className="bg-transparent border-none outline-none text-white w-full md:w-64 placeholder:text-gray-600"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
                    <div className="flex items-center gap-2 text-gray-500 mr-2">
                        <Filter className="w-4 h-4" />
                    </div>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat)}
                            className={cn(
                                "px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap",
                                filter === cat
                                    ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/25"
                                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Table */}
                {loading ? (
                    <div className="glass-card p-20 text-center">
                        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
                        <p className="text-gray-400">正在获取市场数据...</p>
                    </div>
                ) : (
                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="p-5 text-gray-400 font-semibold text-sm">项目名称</th>
                                        <th className="p-5 text-gray-400 font-semibold text-sm">赛道</th>
                                        <th className="p-5 text-gray-400 font-semibold text-sm cursor-pointer hover:text-white transition group" onClick={() => handleSort('volume')}>
                                            <div className="flex items-center gap-1">
                                                交易量
                                                <ArrowUpDown size={14} className="text-gray-600 group-hover:text-purple-400" />
                                            </div>
                                        </th>
                                        <th className="p-5 text-gray-400 font-semibold text-sm">预期时间</th>
                                        <th className="p-5 text-gray-400 font-semibold text-sm cursor-pointer hover:text-white transition group" onClick={() => handleSort('probability')}>
                                            <div className="flex items-center gap-1">
                                                概率
                                                <ArrowUpDown size={14} className="text-gray-600 group-hover:text-purple-400" />
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredMarkets.length === 0 ? (
                                        <tr><td colSpan={5} className="p-16 text-center text-gray-500">暂无数据</td></tr>
                                    ) : (
                                        filteredMarkets.map((market, i) => (
                                            <tr key={market.id} className="hover:bg-white/[0.02] transition-colors group fade-in-up" style={{ animationDelay: `${i * 30}ms` }}>
                                                <td className="p-5">
                                                    <Link
                                                        href={`/projects/${market.id}`}
                                                        className="font-semibold text-white group-hover:text-purple-300 transition flex items-center gap-2"
                                                    >
                                                        {market.title}
                                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
                                                    </Link>
                                                    {market.top_outcome && (
                                                        <p className="text-xs text-gray-600 mt-1">→ {market.top_outcome}</p>
                                                    )}
                                                </td>
                                                <td className="p-5">
                                                    <span className="px-2.5 py-1 rounded-lg text-xs bg-white/5 text-gray-300 border border-white/10">
                                                        {market.category || 'Other'}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-gray-300 font-mono text-sm">{formatCurrency(market.volume)}</td>
                                                <td className="p-5 text-gray-500 text-sm">
                                                    {market.expire_time ? new Date(market.expire_time).toLocaleDateString('zh-CN') : '-'}
                                                </td>
                                                <td className="p-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                            <div
                                                                className={cn("h-full rounded-full",
                                                                    (market.probability || 0) >= 0.7 ? "bg-gradient-to-r from-emerald-500 to-emerald-400" :
                                                                        (market.probability || 0) >= 0.4 ? "bg-gradient-to-r from-amber-500 to-amber-400" :
                                                                            "bg-gradient-to-r from-rose-500 to-rose-400"
                                                                )}
                                                                style={{ width: `${Math.max((market.probability || 0) * 100, 3)}%` }}
                                                            />
                                                        </div>
                                                        <span className={cn("text-sm font-bold",
                                                            (market.probability || 0) >= 0.7 ? "text-emerald-400" :
                                                                (market.probability || 0) >= 0.4 ? "text-amber-400" : "text-rose-400"
                                                        )}>
                                                            {formatPercentage(market.probability || 0)}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-5 border-t border-white/5 text-center text-gray-500 text-sm">
                            共 {filteredMarkets.length} 个发币预测市场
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
