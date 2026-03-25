import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const STATUS_COLORS = {
  planning: '#9B59B6',
  active: '#1F4E78',
  completed: '#27AE60',
  on_hold: '#F39C12',
};

const MilestoneChart = ({ projects }) => {
  if (!projects || projects.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0', color: '#aaa' }}>
        프로젝트 데이터가 없습니다.
      </div>
    );
  }

  const data = projects.slice(0, 10).map(p => ({
    name: p.name.length > 8 ? p.name.slice(0, 8) + '..' : p.name,
    progress: p.checklist_progress || 0,
    status: p.status,
    id: p.id,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} />
        <Tooltip
          formatter={(value) => [`${value}%`, '진행률']}
          labelFormatter={(label, payload) => {
            if (payload?.[0]) return payload[0].payload.id;
            return label;
          }}
        />
        <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={STATUS_COLORS[entry.status] || '#1F4E78'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default MilestoneChart;
