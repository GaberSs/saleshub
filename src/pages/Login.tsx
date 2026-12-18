import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowUpRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useApp } from '@/store';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';

export default function Login() {
  const { setSession } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('gabriel@saleshub.app');
  const [password, setPassword] = useState('demo1234');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const session = await api.login(email);
    setSession(session);
    navigate('/');
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        {/* layered background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-violet-600 to-indigo-900" />
        <div className="absolute -left-20 -top-24 size-80 rounded-full bg-violet-300/25 blur-3xl" />
        <div className="absolute -bottom-28 -right-10 size-96 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,.7) 1px, transparent 0)',
            backgroundSize: '24px 24px',
            maskImage: 'linear-gradient(to bottom, black, transparent 88%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 88%)',
          }}
        />

        {/* brand */}
        <div className="relative flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20 backdrop-blur"><Zap className="size-5" /></span>
          <span className="text-lg font-semibold tracking-tight">SalesHub</span>
        </div>

        {/* headline + product preview */}
        <div className="relative space-y-9">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 ring-1 ring-white/15 backdrop-blur">
              <span className="size-1.5 rounded-full bg-emerald-300" /> Pipeline em tempo real
            </span>
            <h1 className="text-[2.6rem] font-semibold leading-[1.05] tracking-tight">
              Seu pipeline,<br />sempre em <span className="text-violet-200">movimento</span>.
            </h1>
            <p className="max-w-xs text-sm leading-relaxed text-white/65">
              Acompanhe cada negócio da prospecção ao fechamento e saiba exatamente quanto vai entrar.
            </p>
          </div>

          {/* floating glass cards */}
          <div className="relative h-44 max-w-md">
            <div className="absolute right-2 top-0 w-52 rotate-[4deg] rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur-md">
              <p className="text-xs text-white/60">Previsão ponderada</p>
              <p className="mt-1 text-xl font-semibold tabular">R$ 226 mil</p>
              <div className="mt-3 flex items-end gap-1.5">
                {[16, 26, 20, 32, 28, 38].map((h, i) => (
                  <span key={i} className="w-2.5 rounded-sm bg-white/70" style={{ height: h }} />
                ))}
              </div>
            </div>
            <div className="absolute left-0 top-7 w-64 -rotate-[3deg] rounded-2xl border border-white/15 bg-white/15 p-4 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-400/90 px-2 py-0.5 text-[11px] font-semibold text-amber-950">Negociação</span>
                <ArrowUpRight className="size-4 text-white/60" />
              </div>
              <p className="mt-3 text-sm font-medium">Pacote enterprise</p>
              <p className="text-xs text-white/60">Stark Industries</p>
              <p className="mt-2 text-2xl font-semibold tabular">R$ 24.800</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full w-4/5 rounded-full bg-white" /></div>
              <div className="mt-3 flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-indigo-400 text-[10px] font-semibold">AP</span>
                <span className="text-xs text-white/70">Ana Prado · 80% de chance</span>
              </div>
            </div>
          </div>
        </div>

        {/* footer */}
        <p className="relative text-xs text-white/50">Projeto de portfólio · dados de demonstração</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div className="space-y-1.5 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Zap className="size-5" /></span>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Entrar no SalesHub</h2>
            <p className="text-sm text-muted-foreground">Use as credenciais de demonstração abaixo.</p>
          </div>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
          <p className="text-center text-xs text-muted-foreground">Demo pública · nenhum dado é enviado a servidores.</p>
        </form>
      </div>
    </div>
  );
}
