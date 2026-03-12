# PRD — App de Ordem de Serviço para PC

## 1) Problema original
**Solicitação do usuário:** “crie um app de ordem de serviço para pc”

## 2) Decisões de arquitetura
- **Frontend:** React + React Router + Shadcn UI + Tailwind
- **Backend:** FastAPI
- **Banco:** MongoDB (via `MONGO_URL` já existente)
- **Integração frontend/backend:** `process.env.REACT_APP_BACKEND_URL` (sem hardcode)
- **Modelo de dados:** UUIDs de aplicação (evita serialização de ObjectId no payload)
- **Design:** Seguido `/app/design_guidelines.json` (tema profissional claro, sidebar, dashboard denso, sheet e dialog)

## 3) Personas
- **Dono da assistência técnica:** precisa visão rápida de fila, status e faturamento
- **Técnico de bancada:** atualiza diagnóstico, status e observações de cada OS
- **Atendimento/recepção:** cadastra cliente, equipamento e abre OS rapidamente

## 4) Requisitos centrais (escopo estático do MVP)
- Cadastro de clientes
- Cadastro de equipamentos vinculados a cliente
- Abertura de ordem de serviço para PC/notebook
- Atualização de status e dados da OS
- Remoção de OS com confirmação
- Dashboard com métricas principais
- Navegação por páginas dedicadas (Dashboard, Clientes, Equipamentos, Ordens)

## 5) O que foi implementado
### 2026-03-12
- Backend completo com endpoints:
  - `POST/GET /api/customers`
  - `POST/GET /api/devices`
  - `POST/GET/PATCH/DELETE /api/service-orders`
  - `GET /api/service-orders/{order_id}`
  - `GET /api/dashboard/metrics`
  - `GET /api/service-orders/meta`
- Criação de endpoints com **HTTP 201** para recursos criados.
- Dashboard frontend com 4 KPIs: em andamento, aguardando aprovação, concluídas hoje, faturamento.
- Tela de clientes: formulário + tabela.
- Tela de equipamentos: formulário + tabela vinculada a cliente.
- Tela de ordens:
  - listagem em tabela com colunas (ID, Cliente, Equipamento, Status, Data, Prioridade)
  - criação via **Sheet**
  - edição detalhada (status, prioridade, valores, diagnóstico, observações, nota de atualização)
  - remoção com **Dialog** de confirmação
- Sidebar colapsável e toggle de tema (claro/escuro).
- Toasters com `sonner`.
- `data-testid` aplicados em elementos interativos e informações críticas.
- Ajuste de UX no Sheet para evitar problema intermitente de viewport em automação.

## 6) Backlog priorizado
### P0 (alta prioridade)
- Exportação/impressão de OS em PDF
- Filtro avançado por período/técnico/status
- Máscaras de campos (telefone, moeda)

### P1 (média prioridade)
- Histórico completo por cliente (todas as OS e equipamentos)
- Alertas de prazo e OS paradas
- Ordenação e paginação nas tabelas

### P2 (baixa prioridade)
- Painel de configurações da empresa (logo, dados de impressão)
- Relatórios mensais com comparação de produtividade
- Tags personalizadas por tipo de reparo

## 7) Próximas tarefas objetivas
1. Implementar impressão/PDF da ordem de serviço.
2. Adicionar filtros avançados por data e técnico.
3. Melhorar UX de formulários com máscaras e validações visuais.
4. Adicionar paginação e ordenação nas listagens.
