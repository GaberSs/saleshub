import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOpportunityMutations, useClients, useSellers } from '@/hooks/queries';
import { PIPELINE, type OpportunityView, type Stage } from '@/lib/api';
import { todayISO } from '@/lib/format';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const STAGES: Stage[] = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
const STAGE_LABEL: Record<Stage, string> = { lead: 'Lead', qualified: 'Qualificado', proposal: 'Proposta', negotiation: 'Negociação', won: 'Ganho', lost: 'Perdido' };

const schema = z.object({
  title: z.string().min(2, 'Informe o título'),
  clientId: z.string().min(1, 'Selecione o cliente'),
  sellerId: z.string().min(1, 'Selecione o vendedor'),
  value: z.number({ error: 'Informe o valor' }).positive('Deve ser maior que zero'),
  stage: z.enum(['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost']),
  closeDate: z.string().min(1, 'Informe a data'),
});
type FormValues = z.infer<typeof schema>;

export function OpportunityDialog({ open, onOpenChange, opportunity, defaultStage }: { open: boolean; onOpenChange: (o: boolean) => void; opportunity?: OpportunityView; defaultStage?: Stage }) {
  const { create, update } = useOpportunityMutations();
  const { data: clients } = useClients();
  const { data: sellers } = useSellers();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { stage: defaultStage ?? 'lead', closeDate: todayISO() },
  });

  useEffect(() => {
    if (open) {
      reset(opportunity
        ? { title: opportunity.title, clientId: opportunity.clientId, sellerId: opportunity.sellerId, value: opportunity.value, stage: opportunity.stage, closeDate: opportunity.closeDate }
        : { title: '', clientId: '', sellerId: '', value: undefined as unknown as number, stage: defaultStage ?? 'lead', closeDate: todayISO() });
    }
  }, [open, opportunity, defaultStage, reset]);

  async function onSubmit(v: FormValues) {
    if (opportunity) await update.mutateAsync({ id: opportunity.id, dto: v });
    else await create.mutateAsync(v);
    onOpenChange(false);
  }

  const clientId = watch('clientId');
  const sellerId = watch('sellerId');
  const stage = watch('stage');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{opportunity ? 'Editar oportunidade' : 'Nova oportunidade'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input {...register('title')} placeholder="Licenças anuais" />
            {errors.title && <p className="text-xs text-[var(--danger)]">{errors.title.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Cliente</Label>
              <Select value={clientId} onValueChange={(v) => setValue('clientId', v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {clients?.map((c) => <SelectItem key={c.id} value={c.id}>{c.company} — {c.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.clientId && <p className="text-xs text-[var(--danger)]">{errors.clientId.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Vendedor</Label>
              <Select value={sellerId} onValueChange={(v) => setValue('sellerId', v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {sellers?.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.sellerId && <p className="text-xs text-[var(--danger)]">{errors.sellerId.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Valor (R$)</Label>
              <Input type="number" step="100" {...register('value', { valueAsNumber: true })} placeholder="12000" />
              {errors.value && <p className="text-xs text-[var(--danger)]">{errors.value.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Etapa</Label>
              <Select value={stage} onValueChange={(v) => setValue('stage', v as Stage)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => <SelectItem key={s} value={s}>{STAGE_LABEL[s]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Fechamento</Label>
              <Input type="date" {...register('closeDate')} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Probabilidade da etapa: {((PIPELINE.find((p) => p.id === stage)?.probability ?? (stage === 'won' ? 1 : 0)) * 100).toFixed(0)}%
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSubmitting}>{opportunity ? 'Salvar' : 'Criar'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
