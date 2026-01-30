'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMemo } from 'react';
import { format } from 'date-fns';

interface Props {
    data: { date: string; count: number }[];
}

export function RiskAreaChart({ data }: Props) {
    const formattedData = useMemo(() => {
        return data?.map(item => ({
            ...item,
            date: format(new Date(item.date), 'MMM dd')
        })) || [];
    }, [data]);

    if (!data || data.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-slate-500">
                No trend data available
            </div>
        );
    }

    return (
        <div className="w-full" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart
                    data={formattedData}
                    margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                    }}
                >
                    <defs>
                        <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#d946ef" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#d946ef" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis
                        dataKey="date"
                        stroke="#94a3b8"
                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#94a3b8"
                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(15, 23, 42, 0.9)',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#f8fafc'
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#d946ef"
                        fillOpacity={1}
                        fill="url(#colorRisk)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
