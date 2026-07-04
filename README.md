# Cadastro Geo — Frontend

Aplicação web para **extrair coordenadas geográficas (latitude/longitude) de arquivos DWG e PDF**, exibir os resultados em relatório, visualizá-los em mapa e exportar (CSV/Excel).

Frontend em **Next.js 15 (App Router) + TypeScript + React 19**, recriando fielmente o handoff de design (variação "menu lateral"). Os dados hoje vêm de uma camada **mock** desacoplada, pronta para ser trocada pelo backend real.

## Telas

| Rota | Descrição |
|---|---|
| `/login` | Autenticação (mock, pronto para Firebase Auth). Painel de marca + e-mail/senha + Google. |
| `/importar` | Upload em lote de DWG/PDF com dropzone, fila com progresso e redirecionamento ao relatório ao concluir. |
| `/relatorio` | Tabela Arquivo / Obra / Coordenadas / Zona / Método / Status / Conversão PDF + drawer de detalhe. |
| `/mapa` | Seletor de obra + mapa Leaflet/OpenStreetMap com os pontos, lista lateral e card do ponto selecionado. |

`/` redireciona para `/relatorio`. O **login gate** (`AppShell`) impede o acesso às telas do app sem autenticação.

## Stack

- **Next.js 15** (App Router, `output: standalone` para deploy em VPS)
- **React 19** + **TypeScript** (strict)
- **CSS Modules** + variáveis CSS com os design tokens do handoff (`src/app/globals.css`)
- **Fontes:** Public Sans + JetBrains Mono via `next/font`; ícones **Material Symbols Outlined**
- **Mapa:** [Leaflet](https://leafletjs.com/) + OpenStreetMap (gratuito, sem chave de API)

## Rodando localmente

```bash
npm install
npm run dev        # http://localhost:3000
```

Login de exemplo: qualquer e-mail/senha (mock). O protótipo usa `guilherme@exemplo.com`.

```bash
npm run build      # build de produção
npm start          # serve o build
```

## Estrutura

```
src/
├── app/
│   ├── globals.css              # design tokens (variáveis CSS)
│   ├── layout.tsx               # fontes + AuthProvider
│   ├── page.tsx                 # redirect → /relatorio
│   ├── login/                   # tela de login
│   └── (app)/                   # rotas protegidas (shell com sidebar)
│       ├── layout.tsx           # AppShell (login gate)
│       ├── importar/
│       ├── relatorio/
│       └── mapa/
├── components/
│   ├── AppShell.tsx             # sidebar + topbar + gate de auth
│   ├── Sidebar.tsx / Topbar.tsx
│   ├── DetailDrawer.tsx         # painel de detalhe do arquivo
│   ├── MapView.tsx              # mapa Leaflet (client-only)
│   ├── Icon.tsx                 # Material Symbols
│   └── search-context.tsx / nav.ts
└── lib/
    ├── types.ts                 # modelo de domínio (contrato com o backend)
    ├── api.ts                   # camada de dados — ÚNICO ponto de integração
    ├── auth-context.tsx         # autenticação (mock → Firebase)
    ├── mock-data.ts             # dados de exemplo
    ├── format.ts / export-csv.ts
```

## Integrando o backend

O frontend foi desenhado para que a troca do mock pelo backend real seja **local e sem tocar nos componentes**.

### 1. Dados (`src/lib/api.ts`)

É o único módulo que o app usa para buscar dados. Cada função já tem o caminho HTTP pronto — basta definir `NEXT_PUBLIC_API_BASE_URL` no ambiente e, quando presente, `hasBackend` passa a `true` e as chamadas vão para a sua API. Mantenha as assinaturas e o formato de retorno (ver `src/lib/types.ts`).

```
GET  /files                 → GeoFile[]
GET  /files/:id             → GeoFile
GET  /batches/latest        → BatchSummary
GET  /report/counts         → { processados, comCoordenadas, semCoordenadas, erros }
POST /files/:id/convert     → dispara conversão para PDF
```

### 2. Autenticação (`src/lib/auth-context.tsx`)

Implementação atual é um mock em `localStorage` com a mesma superfície do Firebase Auth. Procure os comentários `FIREBASE:` — basta instalar `firebase`, criar o `auth` e trocar o corpo de `loginWithEmail`, `loginWithGoogle`, `logout` e o efeito de bootstrap por `onAuthStateChanged`. Preencha as variáveis `NEXT_PUBLIC_FIREBASE_*` (ver `.env.example`).

### 3. Variáveis de ambiente

Copie `.env.example` para `.env.local` (dev) ou configure na VPS.

## Deploy em VPS

O projeto usa `output: standalone`, que gera um servidor Node autocontido.

### Opção A — Docker (recomendado)

```bash
docker build -t cadastro-geo .
docker run -p 3000:3000 --env-file .env cadastro-geo
```

### Opção B — Node direto na VPS

```bash
npm ci
npm run build
# copie .next/standalone, .next/static e public/ para a VPS e rode:
node server.js       # escuta em PORT (default 3000)
```

Coloque um **Nginx** (ou Caddy) na frente para TLS e proxy reverso para a porta 3000. Use `pm2` ou um serviço `systemd` para manter o processo vivo.

## Notas de fidelidade

- Layout escolhido: **variação B (menu lateral)** com tabela neutra (status como texto + ponto colorido), conforme preferência indicada no handoff.
- Os dados de exemplo reproduzem os arquivos do protótipo. A fila de importação começa vazia e é populada ao selecionar/arrastar arquivos (comportamento realista para o backend futuro).
