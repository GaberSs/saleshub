import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useClientMutations } from '@/hooks/queries';
import type { Client } from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const schema = z.object({
  name: z.string().min(2, 'Informe o nome'),
  company: z.string().min(1, 'Informe a empresa'),
  email: z.string().email('E-mail inválido'),
  phone: z.string().min(6, 'Informe o telefone'),
  type: z.enum(['person', 'company']),
  tags: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export function ClientDialog({ open, onOpenChange, client }: { open: boolean; onOpenChange: (o: boolean) => void; client?: Client }) {
  const { create, update } = useClientMutations();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'company', tags: '' },
  });

  useEffect(() => {
    if (open) {
      reset(client
        ? { name: client.name, company: client.company, email: client.email, phone: client.phone, type: client.type, tags: client.tags.join(', ') }
        : { name: '', company: '', email: '', phone: '', type: 'company', tags: '' });
    }
  }, [open, client, reset]);

  async function onSubmit(v: FormValues) {
    const dto = {
      name: v.name, company: v.company, email: v.email, phone: v.phone, type: v.type,
      tags: (v.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    };
    if (client) await update.mutateAsync({ id: client.id, dto });
    else await create.mutateAsync(dto);
    onOpenChange(false);
  }

  const type = watch('type');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{client ? 'Editar cliente' : 'Novo cliente'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Nome</Label>
              <Input {...register('name')} placeholder="Marina Lopes" />
              {errors.name && <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Empresa</Label>
              <Input {...register('company')} placeholder="Acme S.A." />
              {errors.company && <p className="text-xs text-[var(--danger)]">{errors.company.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>E-mail</Label>
              <Input {...register('email')} placeholder="nome@empresa.com" />
              {errors.email && <p className="text-xs text-[var(--danger)]">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Telefone</Label>
              <Input {...register('phone')} placeholder="(11) 90000-0000" />
              {errors.phone && <p className="text-xs text-[var(--danger)]">{errors.phone.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => setValue('type', v as 'person' | 'company')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="company">Empresa</SelectItem>
                  <SelectItem value="person">Pessoa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Tags</Label>
              <Input {...register('tags')} placeholder="Inbound, Enterprise" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSubmitting}>{client ? 'Salvar' : 'Criar'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
