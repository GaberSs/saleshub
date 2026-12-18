import { useState } from 'react';
import { Download, FileText, Trophy, Percent, Receipt, TrendingDown } from 'lucide-react';
import { useReport } from '@/hooks/queries';
import { brl } from '@/lib/format';
import { exportCsv, exportPdf } from '@/lib/export';
import type { ReportData } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton, ErrorState } from '@/components/ui/misc';
import { WonLostChart } from '@/components/charts';
import { cn } from '@/lib/utils';

const PERIODS: { id: ReportData['period']; label: string }[] = [
  { id: '3m', label: '3 meses' },
  { id: '6m', label: '6 meses' },
  { id: '12m', label: '12 meses' },
];

function Stat({ icon: Icon, label, value, tone }: { icon: React.ElementType; label: string; value: string; tone?: string }) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary" style={tone ? { background: tone + '1a', color: tone } : undefined}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="tabular truncate text-xl font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Reports() {
  const [period, setPeriod] = useState<ReportData['period']>('6m');
  const { data, isLoading, isError, refetch } = useReport(period);

  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  const maxSeller = Math.max(...(data?.bySeller.map((s) => s.won) ?? [1]), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Relatórios</h1>
          <p className="text-sm text-muted-foreground">Desempenho de vendas por período.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={!data} onClick={() => data && exportCsv(data)}><Download className="size-4" /> CSV</Button>
          <Button variant="outline" size="sm" disabled={!data} onClick={() => data && exportPdf(data)}><FileText className="size-4" /> PDF</Button>
        </div>
      </div>

      <div className="inline-flex rounded-lg border border-border p-0.5 text-sm">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={cn('rounded-md px-3 py-1.5 transition-colors', period === p.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)
        ) : (
          <>
            <Stat icon={Trophy} label="Receita ganha" value={brl(data.wonValue)} tone="#059669" />
            <Stat icon={Receipt} label="Ticket médio" value={brl(data.avgTicket)} />
            <Stat icon={Percent} label="Conversão" value={`${data.conversion.toFixed(0)}%`} tone="#8b5cf6" />
            <Stat icon={TrendingDown} label="Perdidos" value={String(data.lostCount)} tone="#e11d48" />
          </>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle>Ganhos vs perdidos por mês</CardTitle></CardHeader>
        <CardContent>
          {isLoading || !data ? <Skeleton className="h-64" /> : <WonLostChart data={data.byMonth} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Receita por vendedor</CardTitle></CardHeader>
        <CardContent>
          {isLoading || !data ? (
            <Skeleton className="h-40" />
          ) : data.bySeller.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Nenhum negócio ganho no período.</p>
          ) : (
            <div className="space-y-4">
              {data.bySeller.map((s) => (
                <div key={s.seller}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                      {s.seller}
                      <span className="text-xs text-muted-foreground">{s.deals} {s.deals === 1 ? 'negócio' : 'negócios'}</span>
                    </span>
                    <span className="tabular font-medium">{brl(s.won)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full" style={{ width: `${(s.won / maxSeller) * 100}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
