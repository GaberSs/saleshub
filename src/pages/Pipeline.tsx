import { useEffect, useMemo, useState } from 'react';
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors, useDraggable, useDroppable, closestCorners,
  type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core';
import { Plus, GripVertical, MoreVertical, Pencil, Trash2, CalendarDays } from 'lucide-react';
import { useOpportunities, useOpportunityMutations } from '@/hooks/queries';
import { PIPELINE, type OpportunityView, type Stage } from '@/lib/api';
import { brl, compactBrl, formatDate, initials } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Skeleton, ErrorState } from '@/components/ui/misc';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { OpportunityDialog } from '@/components/OpportunityDialog';

function Card({ opp, onEdit, onDelete, onLost }: { opp: OpportunityView; onEdit: () => void; onDelete: () => void; onLost: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: opp.id });
  return (
    <div
      ref={setNodeRef}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, opacity: isDragging ? 0.4 : 1 } : undefined}
      className="rounded-lg border border-border bg-card p-3 shadow-sm"
    >
      <div className="flex items-start justify-between gap-1">
        <div className="flex items-start gap-1.5">
          <button {...attributes} {...listeners} className="mt-0.5 cursor-grab text-muted-foreground active:cursor-grabbing" aria-label="Arrastar">
            <GripVertical className="size-4" />
          </button>
          <p className="text-sm font-medium leading-tight">{opp.title}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="rounded p-0.5 text-muted-foreground hover:bg-muted/60"><MoreVertical className="size-4" /></button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={onEdit}><Pencil /> Editar</DropdownMenuItem>
            <DropdownMenuItem onClick={onLost}>Marcar como perdido</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDelete} className="text-[var(--danger)]"><Trash2 /> Excluir</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="mt-1 pl-5 text-xs text-muted-foreground">{opp.client.company}</p>
      <div className="mt-2 flex items-center justify-between pl-5">
        <span className="tabular text-sm font-semibold">{brl(opp.value)}</span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground"><CalendarDays className="size-3" />{formatDate(opp.closeDate)}</span>
      </div>
      <div className="mt-2 flex items-center gap-1.5 pl-5">
        <span className="grid size-5 place-items-center rounded-full text-[10px] font-semibold text-white" style={{ background: opp.seller.color }}>
          {initials(opp.seller.name)}
        </span>
        <span className="text-xs text-muted-foreground">{opp.seller.name}</span>
      </div>
    </div>
  );
}

function Column({ stage, label, color, items, onAdd, children }: { stage: Stage; label: string; color: string; items: OpportunityView[]; onAdd: () => void; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const total = items.reduce((a, o) => a + o.value, 0);
  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full" style={{ background: color }} />
          <span className="text-sm font-semibold">{label}</span>
          <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">{items.length}</span>
        </div>
        <button onClick={onAdd} className="rounded p-1 text-muted-foreground hover:bg-muted/60" aria-label="Adicionar"><Plus className="size-4" /></button>
      </div>
      <p className="mb-2 px-1 tabular text-xs text-muted-foreground">{compactBrl(total)}</p>
      <div
        ref={setNodeRef}
        className={`flex min-h-32 flex-1 flex-col gap-2 rounded-lg border border-dashed p-2 transition-colors ${isOver ? 'border-primary bg-primary/5' : 'border-border/60'}`}
      >
        {children}
      </div>
    </div>
  );
}

export default function Pipeline() {
  const { data, isLoading, isError, refetch } = useOpportunities();
  const { move, remove } = useOpportunityMutations();
  const [local, setLocal] = useState<OpportunityView[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OpportunityView | undefined>();
  const [addStage, setAddStage] = useState<Stage | undefined>();
  const [toDelete, setToDelete] = useState<OpportunityView | undefined>();

  useEffect(() => { if (data) setLocal(data); }, [data]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const byStage = useMemo(() => {
    const map: Record<string, OpportunityView[]> = {};
    for (const p of PIPELINE) map[p.id] = [];
    for (const o of local) (map[o.stage] ??= []).push(o);
    return map;
  }, [local]);

  const active = local.find((o) => o.id === activeId);

  function onDragStart(e: DragStartEvent) { setActiveId(String(e.active.id)); }
  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const id = String(active.id);
    const newStage = String(over.id) as Stage;
    const opp = local.find((o) => o.id === id);
    if (!opp || opp.stage === newStage) return;
    setLocal((prev) => prev.map((o) => (o.id === id ? { ...o, stage: newStage } : o)));
    void move.mutateAsync({ id, stage: newStage });
  }

  function openNew(stage?: Stage) { setEditing(undefined); setAddStage(stage); setDialogOpen(true); }
  function openEdit(o: OpportunityView) { setEditing(o); setAddStage(undefined); setDialogOpen(true); }
  function markLost(o: OpportunityView) {
    setLocal((prev) => prev.filter((x) => x.id !== o.id));
    void move.mutateAsync({ id: o.id, stage: 'lost' });
  }

  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Pipeline</h1>
          <p className="text-sm text-muted-foreground">Arraste os cards entre as etapas para atualizar o status.</p>
        </div>
        <Button onClick={() => openNew()}><Plus className="size-4" /> Nova oportunidade</Button>
      </div>

      {isLoading ? (
        <div className="flex gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-96 w-72 shrink-0" />)}
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {PIPELINE.map((p) => (
              <Column key={p.id} stage={p.id} label={p.label} color={p.color} items={byStage[p.id] ?? []} onAdd={() => openNew(p.id)}>
                {(byStage[p.id] ?? []).map((o) => (
                  <Card key={o.id} opp={o} onEdit={() => openEdit(o)} onDelete={() => setToDelete(o)} onLost={() => markLost(o)} />
                ))}
                {(byStage[p.id] ?? []).length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">Solte um card aqui</p>}
              </Column>
            ))}
          </div>
          <DragOverlay>
            {active ? (
              <div className="w-64 rotate-2 rounded-lg border border-primary bg-card p-3 shadow-lg">
                <p className="text-sm font-medium">{active.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{active.client.company}</p>
                <p className="mt-2 tabular text-sm font-semibold">{brl(active.value)}</p>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <OpportunityDialog open={dialogOpen} onOpenChange={setDialogOpen} opportunity={editing} defaultStage={addStage} />

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir oportunidade</DialogTitle>
            <DialogDescription>Remover <strong>{toDelete?.title}</strong> do pipeline. Esta ação não pode ser desfeita.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(undefined)}>Cancelar</Button>
            <Button variant="destructive" onClick={async () => { if (toDelete) { setLocal((p) => p.filter((x) => x.id !== toDelete.id)); await remove.mutateAsync(toDelete.id); } setToDelete(undefined); }}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
