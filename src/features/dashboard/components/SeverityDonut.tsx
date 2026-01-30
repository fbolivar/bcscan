'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface Props {
    counts: Record<string, number>;
}

const COLORS: Record<string, string> = {
    critical: '#f43f5e', // Rose 500
    high: '#f97316',     // Orange 500
    medium: '#eab308',   // Yellow 500
    low: '#22d3ee',      // Cyan 400
    info: '#94a3b8',     // Slate 400
    unknown: '#334155'   // Slate 700
};

export function SeverityDonut({ counts }: Props) {
    const data = Object.entries(counts || {}).map(([name, value]) => ({
        name,
        value
    })).filter(item => item.value > 0);

    if (data.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-slate-500">
                No vulnerability data
            </div>
        );
    }

    return (
        <div className="w-full" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[entry.name.toLowerCase()] || COLORS.unknown} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(15, 23, 42, 0.9)',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#f8fafc',
                            textTransform: 'capitalize'
                        }}
                        itemStyle={{ color: '#f8fafc' }}
                    />
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(value) => <span className="text-slate-300 capitalize text-[10px] font-mono font-bold tracking-tight">{value}</span>}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
