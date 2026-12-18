# SalesHub — CRM de vendas

[![CI](https://github.com/GaberSs/saleshub/actions/workflows/ci.yml/badge.svg)](https://github.com/GaberSs/saleshub/actions/workflows/ci.yml)

CRM de vendas com dashboard de funil, base de clientes e um **pipeline Kanban com arrastar e soltar**. Construído como peça de portfólio seguindo um padrão de stack e qualidade de nível profissional.

> **Demo ao vivo:** https://claude.ai/artifact/XactWcGbFYwriq3wUQswCo
> Credenciais de demonstração já preenchidas na tela de login.

![SalesHub](https://img.shields.io/badge/React-19-61dafb) ![TS](https://img.shields.io/badge/TypeScript-5-3178c6) ![Vite](https://img.shields.io/badge/Vite-8-646cff)

## Funcionalidades

- **Dashboard** — pipeline aberto, receita ganha, taxa de conversão e previsão de receita **ponderada pela probabilidade de cada etapa**; gráficos de receita (6 meses) e ganho por vendedor; funil por etapa.
- **Clientes** — CRUD completo com busca com _debounce_, tipos (empresa/pessoa), tags e validação de formulário.
- **Pipeline** — quadro Kanban por etapa (Lead → Qualificado → Proposta → Negociação → Ganho) com **drag-and-drop** (`@dnd-kit`), totais por coluna, criação rápida por etapa e ações por card (editar, marcar como perdido, excluir).
- **Atividades** — tarefas, ligações e reuniões com filtros (todas/pendentes/concluídas), vínculo a cliente e responsável, data de vencimento com destaque de atraso e _toggle_ de conclusão.
- **Relatórios** — desempenho por período (3/6/12 meses), ganhos vs perdidos por mês, receita por vendedor e **exportação CSV/PDF**.
- Tema claro/escuro, layout responsivo (sidebar fixa no desktop, _drawer_ no mobile), estados de carregamento, vazio e erro.

## Stack

| Camada | Tecnologias |
| --- | --- |
| Core | React 19, TypeScript, Vite 8 |
| UI | Tailwind CSS v4, componentes estilo shadcn/ui sobre Radix UI, lucide-react |
| Estado/dados | TanStack Query v5, Zustand (com `persist`) |
| Formulários | React Hook Form + Zod |
| Gráficos | Recharts |
| Drag & drop | @dnd-kit |
| Rotas | React Router (HashRouter) |
| Testes | Vitest + Testing Library |

## Arquitetura

```
src/
  lib/          camada de dados (api mock tipada + localStorage), formatação
  hooks/        queries e mutations do TanStack Query
  store.ts      sessão + tema (Zustand persistido)
  components/
    ui/         kit de componentes reutilizáveis (Button, Card, Dialog, Select…)
    layout/     AppLayout (sidebar + topbar responsivos)
    charts.tsx  gráficos Recharts com tokens de tema
    *Dialog.tsx formulários de cliente e oportunidade
  pages/        Login, Dashboard, Clients, Pipeline
```

A camada `lib/api.ts` simula uma API REST assíncrona (com _delay_) e persiste no `localStorage`, para que a demo rode 100% no navegador. Um **backend NestJS + Prisma + PostgreSQL** equivalente acompanha o projeto em [`server/`](./server) (auth JWT, CRUD isolado por usuário, Swagger em `/docs`) — o front-end consome a mesma forma de dados.

## Rodando localmente

```bash
npm install
npm run dev        # ambiente de desenvolvimento
npm run test       # testes unitários (Vitest)
npm run build      # build de produção
```

Copie `.env.example` para `.env` para configurar a URL da API quando o backend estiver conectado.

## Qualidade

- **Testes**: unitários para a camada de dados, formatação e componentes de UI (`npm run test`).
- **CI**: GitHub Actions roda lint, typecheck, testes e build a cada push/PR.
- **Tipagem**: estrita, sem `any` nas fronteiras de dados.

## Roadmap

- [x] Dashboard, Clientes, Pipeline Kanban
- [x] Atividades (tarefas, ligações, reuniões) com filtros e status
- [x] Relatórios por período + exportação CSV/PDF
- [x] Backend NestJS + Prisma + JWT (Swagger) — em `server/`
- [x] Testes E2E (Playwright)

## Licença

MIT — ver [LICENSE](./LICENSE).
