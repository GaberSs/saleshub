import { useState } from 'react';
import { Plus, Phone, Users, CheckSquare, Calendar, MoreVertical, Pencil, Trash2, Building2, AlarmClock } from 'lucide-react';
import { useActivities, useActivityMutations } from '@/hooks/queries';
import { formatDate, todayISO } from '@/lib/format';
import type { ActivityType, ActivityView } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton, EmptyState, ErrorState } from '@/components/ui/misc';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ActivityDialog } from '@/components/ActivityDialog';
import { cn } from '@/lib/utils';

const TYPE_META: Record<ActivityType, { label: string; icon: React.ElementType; color: string }> = {
  task: { label: 'Tarefa', icon: CheckSquare, color: '#6366f1' },
  call: { label: 'Ligação', icon: Phone, color: '#059669' },
  meeting: { label: 'Reunião', icon: Users, color: '#d97706' },
};

const FILTERS = [
  { id: undefined, label: 'Todas' },
  { id: 'pending' as const, label: 'Pendentes' },
  { id: 'done' as const, label: 'Concluídas' },
];

export default function Activities() {
  const [filter, setFilter] = useState<'pending' | 'done' | undefined>('pending');
  const { data, isLoading, isError, refetch } = useActivities(filter);
  const { toggle, remove } = useActivityMutations();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ActivityView | undefined>();

  function openNew() { setEditing(undefined); setDialogOpen(true); }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Atividades</h1>
          <p className="text-sm text-muted-foreground">Tarefas, ligações e reuniões da sua equipe.</p>
        </div>
        <Button onClick={openNew}><Plus className="size-4" /> Nova atividade</Button>
      </div>

      <div className="inline-flex rounded-lg border border-border p-0.5 text-sm">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            onClick={() => setFilter(f.id)}
            className={cn('rounded-md px-3 py-1.5 transition-colors', filter === f.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !data || data.length === 0 ? (
        <EmptyState icon={<Calendar className="size-8" />} title="Nenhuma atividade aqui" description="Crie tarefas e follow-ups para não perder nenhum negócio." action={<Button onClick={openNew}><Plus className="size-4" /> Nova atividade</Button>} />
      ) : (
        <div className="space-y-2">
          {data.map((a) => {
            const meta = TYPE_META[a.type];
            const Icon = meta.icon;
            const overdue = !a.done && a.dueDate < todayISO();
            return (
              <Card key={a.id}>
                <CardContent className="flex items-center gap-3 p-3">
                  <button
                    onClick={() => toggle.mutate(a.id)}
                    className={cn('grid size-6 shrink-0 place-items-center rounded-md border transition-colors', a.done ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary')}
                    aria-label={a.done ? 'Reabrir' : 'Concluir'}
                  >
                    {a.done && <CheckSquare className="size-3.5" />}
                  </button>
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg" style={{ background: meta.color + '1a', color: meta.color }}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('truncate text-sm font-medium', a.done && 'text-muted-foreground line-through')}>{a.title}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span>{meta.label}</span>
                      {a.client && <span className="flex items-center gap-1"><Building2 className="size-3" /> {a.client.company}</span>}
                      <span className="flex items-center gap-1">
                        <span className="grid size-4 place-items-center rounded-full text-[8px] font-semibold text-white" style={{ background: a.seller.color }}>
                          {a.seller.name[0]}
                        </span>
                        {a.seller.name}
                      </span>
                    </div>
                  </div>
                  <span className={cn('flex shrink-0 items-center gap-1 text-xs', overdue ? 'font-medium text-[var(--danger)]' : 'text-muted-foreground')}>
                    {overdue ? <AlarmClock className="size-3.5" /> : <Calendar className="size-3.5" />}
                    {formatDate(a.dueDate)}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="rounded p-1 text-muted-foreground hover:bg-muted/60"><MoreVertical className="size-4" /></button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => { setEditing(a); setDialogOpen(true); }}><Pencil /> Editar</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => remove.mutate(a.id)} className="text-[var(--danger)]"><Trash2 /> Excluir</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ActivityDialog open={dialogOpen} onOpenChange={setDialogOpen} activity={editing} />
    </div>
  );
}
