# PetLuxe — Gestão para Clínica Veterinária & Pet Shop

Sistema completo, responsivo (desktop + mobile), com design limpo, moderno e luxuoso, pronto para deploy na Vercel com Supabase.

## Stack

- **React 18 + Vite + TypeScript**
- **Tailwind CSS** com design tokens (paleta verde profundo + dourado/champagne)
- **Supabase** (Postgres + Auth + Storage)
- **TanStack Query** para data fetching e cache
- **React Router** v6
- **Lucide React** (ícones)
- **date-fns** (datas em pt-BR)
- **react-hot-toast**

## Funcionalidades

### Clínica
- Painel com indicadores + card herói do próximo atendimento + aniversariantes + "precisa de atenção"
- Agenda semanal interativa com botão "Atender" que abre prontuário pré-preenchido
- Tutores (CRUD)
- Pets (CRUD com foto via upload, raça por datalist com catálogo, microchip, alergias)
- **Prontuários clínicos** com sinais vitais, diagnóstico, **aplicações** (vacinas, vermífugo, antipulgas, soro) e **receituário** com itens (medicamento + posologia + frequência + duração + quantidade + instruções)
- Vacinas com controle de próxima dose
- Linha do tempo unificada na ficha do pet (consultas, vacinas, aplicações, receituários, agendamentos, faturas)

### Pet Shop
- Catálogo de serviços (banho, tosa, hospedagem, etc.)
- Estoque com SKU, validade, mínimo, movimentações automáticas
- PDV (ponto de venda) com cliente avulso ou cadastrado
- Faturas e recebimentos (PIX, débito, crédito, dinheiro, transferência)
- Alertas de estoque baixo

### Sistema
- Autenticação (e-mail/senha) via Supabase
- Perfis com papéis (admin, vet, staff, recepção)
- Layout responsivo: sidebar no desktop, bottom-nav + drawer no mobile
- Light mode premium com tipografia display + sans

## Estrutura

```
src/
├── components/
│   ├── ui/          # Button, Input, Dialog, DataTable, Card, Badge...
│   └── layout/      # Sidebar, Topbar, MobileNav, AppLayout, ProtectedRoute
├── contexts/        # AuthContext
├── lib/             # supabase.ts, utils.ts, constants.ts
├── pages/           # auth, tutors, pets, appointments, medical, vaccines,
│                    # services, inventory, finance, settings, DashboardPage
├── services/        # camada de acesso a dados (um arquivo por entidade)
├── types/           # tipos compartilhados + Database (tipagem do Supabase)
├── App.tsx          # rotas
├── main.tsx
└── index.css
supabase/
├── schema.sql       # schema completo (idempotente) + RLS + triggers
└── seed.sql         # dados de exemplo (serviços e produtos)
```

## Setup local

1. Instale dependências:
   ```bash
   npm install
   ```

2. Copie o `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```

3. Crie um projeto no [Supabase](https://supabase.com) e copie:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public key` → `VITE_SUPABASE_ANON_KEY`

4. No SQL Editor do Supabase, rode:
   - `supabase/schema.sql` (cria todas as tabelas, RLS, triggers e a view)
   - `supabase/seed.sql` *(opcional — popula serviços e produtos)*

5. **Storage**: crie o bucket `pet-photos` no Supabase (Storage → New bucket).
   - Nome: `pet-photos`
   - **Public bucket**: ✅ marcado
   - File size limit: 5 MB
   - Allowed MIME types: `image/*`

   Em **Storage → Policies → pet-photos**, adicione:
   ```sql
   -- Leitura pública
   create policy "public-read"
     on storage.objects for select
     using (bucket_id = 'pet-photos');

   -- Upload por usuários autenticados
   create policy "auth-upload"
     on storage.objects for insert to authenticated
     with check (bucket_id = 'pet-photos');
   ```
   Sem isso, o upload de foto do pet vai falhar com 403.

6. Rode o app:
   ```bash
   npm run dev
   ```

7. Crie sua primeira conta em `/cadastrar`. Em **Configurações** você pode alterar seu papel para `admin`.

## Deploy na Vercel

1. Crie um repositório no GitHub e envie o código.
2. Em [vercel.com](https://vercel.com) → **Add New Project** → conecte o repositório.
3. Framework: **Vite** (detectado automaticamente).
4. Em **Environment Variables** adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. O `vercel.json` já redireciona o roteamento SPA.

## Design system

- Tipografia: **Inter** (UI) + **Fraunces** (display, toques de luxo)
- Paleta:
  - `brand` — verde profundo (`#1F4538` base) — luxo, calma, natureza
  - `gold` — champagne quente (`#D9A668`) — pontos de destaque
  - `ivory` — off-whites quentes — afasta o ar de "AI"
  - `ink` — neutros para texto
- Sem ícones decorativos em círculos. Componentes acessíveis por foco visível, contraste WCAG AA.
- Animações sutis (`fade-in`, `shimmer`).

## Próximos passos sugeridos

- Upload real de foto de pet usando Supabase Storage
- Notificações automáticas (vacinas próximas, aniversariantes)
- Relatórios financeiros com gráficos (Recharts)
- Integração com WhatsApp para lembretes
- App nativo via Capacitor reaproveitando a UI mobile
