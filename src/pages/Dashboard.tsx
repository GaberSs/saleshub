import { TrendingUp, Trophy, Percent, Briefcase } from 'lucide-react';
import { useDashboard } from '@/hooks/queries';
import { brl, compactBrl } from '@/lib/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton, ErrorState } from '@/components/ui/misc';
import { RevenueChart, SellerChart } from '@/components/charts';
import type { DashboardData } from '@/lib/api';

function StatCard({ icon: Icon, label, value, hint, tone }: { icon: React.ElementType; label: string; value: string; hint?: string; tone?: string }) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary" style={tone ? { background: tone + '1a', color: tone } : undefined}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="tabular truncate text-xl font-semibold">{value}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function Funnel({ data }: { data: DashboardData['byStage'] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-3">
      {data.map((s) => (
        <div key={s.stage}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: s.color }} />
              {s.stage}
              <span className="text-xs text-muted-foreground">({s.count})</span>
            </span>
            <span className="tabular text-muted-foreground">{brl(s.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full" style={{ width: `${(s.value / max) * 100}%`, background: s.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading, isError, refetch } = useDashboard();

  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visão geral do seu funil de vendas.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)
        ) : (
          <>
            <StatCard icon={Briefcase} label="Pipeline aberto" value={String(data.totalOpen)} hint={`${compactBrl(data.forecast)} previsto`} />
            <StatCard icon={Trophy} label="Receita ganha" value={brl(data.wonValue)} hint={`${data.wonCount} negócios`} tone="#059669" />
            <StatCard icon={Percent} label="Conversão" value={`${data.conversion.toFixed(0)}%`} hint={`${data.lostCount} perdidos`} tone="#d97706" />
            <StatCard icon={TrendingUp} label="Previsão ponderada" value={brl(data.forecast)} hint="por probabilidade" tone="#8b5cf6" />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Receita ganha (6 meses)</CardTitle></CardHeader>
          <CardContent>
            {isLoading || !data ? <Skeleton className="h-60" /> : <RevenueChart data={data.evolution} />}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Ganho por vendedor</CardTitle></CardHeader>
          <CardContent>
            {isLoading || !data ? <Skeleton className="h-60" /> : <SellerChart data={data.bySeller} />}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Funil por etapa</CardTitle></CardHeader>
        <CardContent>
          {isLoading || !data ? <Skeleton className="h-40" /> : <Funnel data={data.byStage} />}
        </CardContent>
      </Card>
    </div>
  );
}
