import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, TrendingUp, Users, Target } from 'lucide-react';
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
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-white/15"><Zap className="size-5" /></span>
          <span className="text-lg font-semibold">SalesHub</span>
        </div>
        <div className="space-y-6">
          <h1 className="max-w-md text-3xl font-semibold leading-tight">Feche mais negócios com um pipeline que trabalha por você.</h1>
          <ul className="space-y-3 text-sm text-primary-foreground/80">
            <li className="flex items-center gap-2"><TrendingUp className="size-4" /> Previsão de receita ponderada por etapa</li>
            <li className="flex items-center gap-2"><Users className="size-4" /> Base de clientes centralizada</li>
            <li className="flex items-center gap-2"><Target className="size-4" /> Pipeline Kanban com arrastar e soltar</li>
          </ul>
        </div>
        <p className="text-xs text-primary-foreground/60">Projeto de portfólio · dados de demonstração</p>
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
