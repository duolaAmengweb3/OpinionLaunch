'use client';

import { Market } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { ArrowUpRight, Clock } from 'lucide-react';

interface MarketCardProps {
    market: Market;
}

export default function MarketCard({ market }: MarketCardProps) {
    // Use probability from API if available, otherwise from outcomes
    const topOutcome = market.outcomes?.reduce((prev, current) =>
        (current.price > prev.price) ? current : prev
        , market.outcomes?.[0]);

    const probability = market.probability ?? (topOutcome ? topOutcome.price : 0);
    const probPercent = formatPercentage(probability);

    // 决定进度条颜色
    const getProgressColor = (prob: number) => {
        if (prob >= 0.7) return 'bg-emerald-500';
        if (prob >= 0.3) return 'bg-amber-500';
        return 'bg-rose-500';
    };

    return (
        <div className="bg-[#1a1a2e] border border-white/5 rounded-xl p-5 hover:border-blue-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 group">
            <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                    <h3 className="text-base font-semibold text-gray-100 group-hover:text-blue-400 transition-colors line-clamp-2">
                        {market.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 flex-wrap">
                        <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {market.expire_time ? new Date(market.expire_time).toLocaleDateString('zh-CN') : '待定'}
                        </span>
                        <span>•</span>
                        <span className="text-blue-400 font-medium">
                            {market.is_binary ? '二元预测' : '多选预测'}
                        </span>
                        {market.category && (
                            <>
                                <span>•</span>
                                <span className="text-purple-400">{market.category}</span>
                            </>
                        )}
                    </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-bold ml-3 shrink-0 ${probability >= 0.7 ? 'bg-emerald-500/20 text-emerald-400' :
                        probability >= 0.3 ? 'bg-amber-500/20 text-amber-400' :
                            'bg-rose-500/20 text-rose-400'
                    }`}>
                    {probPercent}
                </div>
            </div>

            {topOutcome && !market.is_binary && (
                <div className="mb-4 p-2 bg-white/5 rounded-lg text-sm flex justify-between items-center">
                    <span className="text-gray-400">当前最高概率:</span>
                    <span className="text-white font-medium">{topOutcome.title}</span>
                </div>
            )}

            {/* Probability Bar */}
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-4">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${getProgressColor(probability)}`}
                    style={{ width: `${Math.max(probability * 100, 5)}%` }}
                ></div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-white/5">
                <div className="flex flex-col">
                    <span className="text-xs text-gray-500">24h 交易量</span>
                    <span className="text-sm font-medium text-gray-200">{formatCurrency(market.volume)}</span>
                </div>

                <a
                    href={`https://app.opinion.trade/market/${market.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white transition-all flex items-center gap-1 text-sm font-medium"
                >
                    详情 <ArrowUpRight size={16} />
                </a>
            </div>
        </div>
    );
}
