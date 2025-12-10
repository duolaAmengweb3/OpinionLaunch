export interface Market {
    id: string;
    title: string;
    volume: number;
    is_binary: boolean;
    expire_time?: string;
    yes_token_id?: string;
    category?: string;
    probability?: number;
    top_outcome?: string;
    outcomes?: MarketOutcome[];

    // Frontend specific
    change24h?: number;
}

export interface MarketOutcome {
    title: string;
    price: number;
    token_id: string;
}

export interface DashboardStats {
    totalMarkets: number;
    totalVolume: number;
    activeProjects: number;
}
