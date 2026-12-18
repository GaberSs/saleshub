import { useEffect, useState } from 'react';
import { Plus, Search, Users, Building2, User, Mail, Phone, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useClients, useClientMutations } from '@/hooks/queries';
import { initials } from '@/lib/format';
import type { Client } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge, Skeleton, EmptyState, ErrorState } from '@/components/ui/misc';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { ClientDialog } from '@/components/ClientDialog';

export default function Clients() {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const { data, isLoading, isError, refetch } = useClients(debounced);
  const { remove } = useClientMutations();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Client | undefined>();
  const [toDelete, setToDelete] = useState<Client | undefined>();

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  function openNew() { setEditing(undefined); setDialogOpen(true); }
  function openEdit(c: Client) { setEditing(c); setDialogOpen(true); }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Clientes</h1>
          <p className="text-sm text-muted-foreground">{data ? `${data.length} registros` : 'Carregando...'}</p>
        </div>
        <Button onClick={openNew}><Plus className="size-4" /> Novo cliente</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome, empresa ou e-mail" className="pl-9" />
      </div>

      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState icon={<Users className="size-8" />} title="Nenhum cliente encontrado" description="Ajuste a busca ou cadastre um novo cliente." action={<Button onClick={openNew}><Plus className="size-4" /> Novo cliente</Button>} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((c) => (
            <Card key={c.id} className="group">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                    {initials(c.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-medium">{c.name}</p>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="rounded-md p-1 text-muted-foreground opacity-0 transition hover:bg-muted/60 group-hover:opacity-100 data-[state=open]:opacity-100"><MoreVertical className="size-4" /></button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => openEdit(c)}><Pencil /> Editar</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setToDelete(c)} className="text-[var(--danger)]"><Trash2 /> Excluir</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                      {c.type === 'company' ? <Building2 className="size-3.5" /> : <User className="size-3.5" />}
                      {c.company}
                    </p>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2 truncate"><Mail className="size-3.5 shrink-0" /> {c.email}</p>
                  <p className="flex items-center gap-2"><Phone className="size-3.5 shrink-0" /> {c.phone}</p>
                </div>
                {c.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.tags.map((t) => <Badge key={t} className="bg-accent/60 text-accent-foreground">{t}</Badge>)}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ClientDialog open={dialogOpen} onOpenChange={setDialogOpen} client={editing} />

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir cliente</DialogTitle>
            <DialogDescription>Remover <strong>{toDelete?.name}</strong> também exclui suas oportunidades. Esta ação não pode ser desfeita.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(undefined)}>Cancelar</Button>
            <Button variant="destructive" onClick={async () => { if (toDelete) await remove.mutateAsync(toDelete.id); setToDelete(undefined); }}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
