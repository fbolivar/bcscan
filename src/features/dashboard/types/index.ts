export interface DashboardStats {
    severity_counts: Record<string, number>;
    risk_trend: { date: string; count: number }[];
    top_assets: {
        id: string;
        hostname: string;
        ip_address: string;
        risk_score: number;
    }[];
}
