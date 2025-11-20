import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FULL_CPI_DATA, CURRENT_CPI } from '../constants';

interface InflationChartProps {
  currentAmount: number;
}

export const InflationChart: React.FC<InflationChartProps> = ({ currentAmount }) => {
  // Changed logic to show purchasing power decline (Negative Relation)
  // Formula: Value = CurrentAmount * (CPI_Current / CPI_Historical)
  // This illustrates how much more purchasing power the same nominal amount had in the past relative to today.
  const data = FULL_CPI_DATA.filter(d => d.year % 5 === 0 || d.year === 2024).map(entry => ({
    year: entry.year,
    value: currentAmount * (CURRENT_CPI / entry.index)
  }));

  const formatYAxis = (val: number) => {
    return new Intl.NumberFormat('en-IN', { notation: "compact", compactDisplay: "short" }).format(val);
  };

  return (
    <div className="h-64 w-full mt-8">
      <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Purchasing Power Decline</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorValueRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="year" 
            tick={{fill: '#94a3b8', fontSize: 12}} 
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tick={{fill: '#94a3b8', fontSize: 12}} 
            axisLine={false}
            tickLine={false}
            tickFormatter={formatYAxis}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', border: 'none' }}
            formatter={(value: number) => [`₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value)}`, 'Purchasing Power (Today\'s ₹)']}
            labelStyle={{ color: '#64748b', marginBottom: '0.25rem' }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#ef4444" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorValueRed)" 
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};