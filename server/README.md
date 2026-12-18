# SalesHub API

Backend REST do SalesHub CRM — **NestJS + Prisma + PostgreSQL**, autenticação JWT e documentação Swagger.

## Stack
- NestJS 10, TypeScript
- Prisma ORM + PostgreSQL
- Passport JWT + bcrypt
- Swagger (OpenAPI) em `/docs`
- class-validator / class-transformer

## Endpoints
| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/auth/register` | Cria usuário e retorna token |
| POST | `/api/auth/login` | Autentica e retorna token |
| GET | `/api/auth/me` | Dados do usuário autenticado |
| GET/POST/PATCH/DELETE | `/api/clients` | CRUD de clientes (com busca) |
| GET/POST/PATCH/DELETE | `/api/opportunities` | CRUD de oportunidades |
| PATCH | `/api/opportunities/:id/move` | Move oportunidade de etapa |
| GET | `/api/sellers` | Lista vendedores |
| GET | `/api/dashboard` | Métricas do funil (previsão ponderada) |

Todas as rotas (exceto register/login) exigem `Authorization: Bearer <token>` e são isoladas por usuário.

## Como rodar
```bash
cp .env.example .env         # configure DATABASE_URL e JWT_SECRET
npm install
npm run prisma:migrate       # cria as tabelas
npm run prisma:seed          # dados de demonstração
npm run start:dev            # API em http://localhost:3000, docs em /docs
```

## Modelo de dados
`User 1—N Seller / Client / Opportunity`. Oportunidade referencia cliente e vendedor, com etapa (`lead → qualified → proposal → negotiation → won → lost`) e valor decimal. Índices por `userId`, `stage` e `clientId`.
