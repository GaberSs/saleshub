import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useActivityMutations, useClients, useSellers } from '@/hooks/queries';
import type { ActivityType, ActivityView } from '@/lib/api';
import { todayISO } from '@/lib/format';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TYPES: { id: ActivityType; label: string }[] = [
  { id: 'task', label: 'Tarefa' },
  { id: 'call', label: 'Ligação' },
  { id: 'meeting', label: 'Reunião' },
];

const schema = z.object({
  title: z.string().min(2, 'Informe o título'),
  type: z.enum(['task', 'call', 'meeting']),
  sellerId: z.string().min(1, 'Selecione o responsável'),
  clientId: z.string().optional(),
  dueDate: z.string().min(1, 'Informe a data'),
});
type FormValues = z.infer<typeof schema>;

const NONE = '__none__';

export function ActivityDialog({ open, onOpenChange, activity }: { open: boolean; onOpenChange: (o: boolean) => void; activity?: ActivityView }) {
  const { create, update } = useActivityMutations();
  const { data: clients } = useClients();
  const { data: sellers } = useSellers();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'task', dueDate: todayISO(), clientId: NONE },
  });

  useEffect(() => {
    if (open) {
      reset(activity
        ? { title: activity.title, type: activity.type, sellerId: activity.sellerId, clientId: activity.clientId ?? NONE, dueDate: activity.dueDate }
        : { title: '', type: 'task', sellerId: '', clientId: NONE, dueDate: todayISO() });
    }
  }, [open, activity, reset]);

  async function onSubmit(v: FormValues) {
    const dto = { title: v.title, type: v.type, sellerId: v.sellerId, dueDate: v.dueDate, clientId: v.clientId === NONE ? undefined : v.clientId };
    if (activity) await update.mutateAsync({ id: activity.id, dto });
    else await create.mutateAsync(dto);
    onOpenChange(false);
  }

  const type = watch('type');
  const sellerId = watch('sellerId');
  const clientId = watch('clientId');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{activity ? 'Editar atividade' : 'Nova atividade'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input {...register('title')} placeholder="Ligar para alinhar proposta" />
            {errors.title && <p className="text-xs text-[var(--danger)]">{errors.title.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => setValue('type', v as ActivityType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Vencimento</Label>
              <Input type="date" {...register('dueDate')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Responsável</Label>
              <Select value={sellerId} onValueChange={(v) => setValue('sellerId', v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {sellers?.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.sellerId && <p className="text-xs text-[var(--danger)]">{errors.sellerId.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Cliente (opcional)</Label>
              <Select value={clientId} onValueChange={(v) => setValue('clientId', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Nenhum</SelectItem>
                  {clients?.map((c) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSubmitting}>{activity ? 'Salvar' : 'Criar'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
