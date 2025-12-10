'use client';

import { useState, useEffect } from 'react';
import { Market } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { Loader2, Rocket, ExternalLink, Star, BarChart3, DollarSign, Calendar, ArrowLeft, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function ProjectDetailPage() {
    const params = useParams();
    const marketId = params.id;
    const [market, setMarket] = useState<Market | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:8000/api/markets/${marketId}`)
            .then(res => res.json())
            .then(data => {
                setMarket(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [marketId]);

    const getProbClass = (prob: number) => {
        if (prob >= 0.7) return 'prob-badge-high';
        if (prob >= 0.4) return 'prob-badge-medium';
        return 'prob-badge-low';
    };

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
                            <NavLink href="/whales">Whales</NavLink>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="relative z-10 max-w-5xl mx-auto px-6 py-10">
                {/* Back Button */}
                <Link href="/projects" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition mb-8 group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    返回项目库
                </Link>

                {loading ? (
                    <div className="glass-card p-20 text-center">
                        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
                        <p className="text-gray-400">正在加载项目详情...</p>
                    </div>
                ) : !market ? (
                    <div className="glass-card p-20 text-center">
                        <p className="text-gray-500">项目不存在</p>
                    </div>
                ) : (
                    <div className="fade-in-up">
                        {/* Hero Card */}
                        <div className="glass-card animated-border p-8 mb-8">
                            <div className="flex items-start justify-between mb-8">
                                <div className="flex-1">
                                    <h1 className="text-3xl font-extrabold text-white mb-4 tracking-tight">{market.title}</h1>
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className="px-3 py-1.5 rounded-xl text-sm bg-white/5 text-gray-300 border border-white/10">
                                            {market.is_binary ? '二元预测' : '多选预测'}
                                        </span>
                                        <span className="px-3 py-1.5 rounded-xl text-sm bg-purple-500/10 text-purple-400 border border-purple-500/20">
                                            Market ID: {market.id}
                                        </span>
                                    </div>
                                </div>
                                <button className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/10 group">
                                    <Star className="w-5 h-5 text-gray-400 group-hover:text-yellow-400 transition" />
                                </button>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white/5 rounded-xl p-5 border border-white/5">
                                    <div className="text-gray-400 text-sm mb-2">最高概率</div>
                                    <div className={`text-4xl font-bold ${(market.probability || 0) >= 0.7 ? 'text-emerald-400' : (market.probability || 0) >= 0.4 ? 'text-amber-400' : 'text-rose-400'}`}>
                                        {formatPercentage(market.probability || 0)}
                                    </div>
                                    {market.top_outcome && (
                                        <div className="mt-2 text-sm text-purple-400">→ {market.top_outcome}</div>
                                    )}
                                </div>

                                <div className="bg-white/5 rounded-xl p-5 border border-white/5">
                                    <div className="text-gray-400 text-sm mb-2 flex items-center gap-2">
                                        <DollarSign className="w-4 h-4" />
                                        总交易量
                                    </div>
                                    <div className="text-4xl font-bold text-white">{formatCurrency(market.volume)}</div>
                                </div>

                                <div className="bg-white/5 rounded-xl p-5 border border-white/5">
                                    <div className="text-gray-400 text-sm mb-2 flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        截止日期
                                    </div>
                                    <div className="text-2xl font-bold text-white">
                                        {market.expire_time
                                            ? new Date(market.expire_time).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
                                            : '待定'
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Outcomes Distribution */}
                        {market.outcomes && market.outcomes.length > 0 && (
                            <div className="glass-card p-6 mb-8">
                                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-purple-400" />
                                    概率分布
                                </h3>
                                <div className="space-y-4">
                                    {market.outcomes.map((outcome, i) => (
                                        <div key={i} className="flex items-center gap-4">
                                            <div className="w-40 text-sm text-gray-400 truncate font-medium">{outcome.title}</div>
                                            <div className="flex-1 relative">
                                                <div className="h-10 bg-white/5 rounded-lg overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-end pr-4"
                                                        style={{ width: `${Math.max((outcome.price || 0) * 100, 10)}%` }}
                                                    >
                                                        <span className="text-sm font-bold text-white">
                                                            {formatPercentage(outcome.price || 0)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Action Button */}
                        <div className="text-center">
                            <a
                                href={`https://app.opinion.trade/market/${market.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-premium inline-flex items-center gap-3 text-lg px-8 py-4"
                            >
                                <TrendingUp className="w-5 h-5 relative z-10" />
                                <span className="relative z-10">在 Opinion 上交易</span>
                                <ExternalLink className="w-5 h-5 relative z-10" />
                            </a>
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
