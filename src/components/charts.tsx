import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { compactBrl, brl, monthLabel } from '@/lib/format';

function cssVar(name: string) {
  if (typeof window === 'undefined') return '#4f46e5';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#4f46e5';
}

const tooltipStyle = {
  background: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  fontSize: 12,
  color: 'var(--foreground)',
};

export function RevenueChart({ data }: { data: { month: string; value: number }[] }) {
  const primary = cssVar('--primary');
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primary} stopOpacity={0.35} />
            <stop offset="100%" stopColor={primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tickFormatter={monthLabel} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v) => compactBrl(v)} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} width={64} />
        <Tooltip contentStyle={tooltipStyle} formatter={((v: number) => [brl(v), 'Ganho']) as never} labelFormatter={(l) => monthLabel(l as string)} />
        <Area type="monotone" dataKey="value" stroke={primary} strokeWidth={2} fill="url(#rev)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function WonLostChart({ data }: { data: { month: string; won: number; lost: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tickFormatter={monthLabel} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v) => compactBrl(v)} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} width={64} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--muted)', opacity: 0.4 }} formatter={((v: number, n: string) => [brl(v), n === 'won' ? 'Ganho' : 'Perdido']) as never} labelFormatter={(l) => monthLabel(l as string)} />
        <Bar dataKey="won" stackId="a" fill="#059669" radius={[4, 4, 0, 0]} barSize={26} />
        <Bar dataKey="lost" stackId="a" fill="#e11d48" opacity={0.6} radius={[4, 4, 0, 0]} barSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SellerChart({ data }: { data: { seller: string; won: number; color: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis type="number" tickFormatter={(v) => compactBrl(v)} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="seller" tick={{ fontSize: 12, fill: 'var(--foreground)' }} axisLine={false} tickLine={false} width={92} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--muted)', opacity: 0.4 }} formatter={((v: number) => [brl(v), 'Ganho']) as never} />
        <Bar dataKey="won" radius={[0, 6, 6, 0]} barSize={22}>
          {data.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
