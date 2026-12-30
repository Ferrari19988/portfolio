# João Pedro Ferrari · Portfólio estático

[Abrir o portfólio](https://ferrari19988.github.io/portfolio/) · [English](https://ferrari19988.github.io/portfolio-en/) · [LinkedIn](https://www.linkedin.com/in/jo%C3%A3o-pedro-ferrari/)

O catálogo reúne 57 projetos em oito áreas. Filtre por área e tecnologia, abra os detalhes da contribuição e use o número de cada ficha para compartilhar o link. A troca de idioma preserva o projeto ou a demonstração aberta. Versões relacionadas aparecem juntas, com nomes de clientes e endereços privados omitidos.

As demonstrações de inventário e finanças usam dados sintéticos e são independentes dos sistemas de origem. O site é estático, sem dependências em tempo de execução ou coleta de dados.

[Desk](https://ferrari19988.github.io/portfolio/#desk) · [CRM jurídico](https://ferrari19988.github.io/portfolio/#crm) · [Kanban](https://ferrari19988.github.io/portfolio/#kanban) · [Messaging](https://ferrari19988.github.io/portfolio/#messaging) · [Pedidos](https://ferrari19988.github.io/portfolio/#order) · [Inventário](https://ferrari19988.github.io/portfolio/#inventory) · [Finanças](https://ferrari19988.github.io/portfolio/#finance)

O Desk simula uma fila de atendimento e mede a resolução no primeiro contato. No CRM jurídico, mova uma proposta para Ganho e confira a mudança no painel financeiro. A demo do Messaging segue no catálogo. Os dados são fictícios, as ações ficam no navegador e nenhuma mensagem é enviada.

## Impacto dos projetos

[Resumo de uma página](assets/Ferrari-PT.pdf) · [Simulador de ROI](https://ferrari19988.github.io/portfolio/#roi)

Os 57 indicadores são sugestões de medição. A conferência de pedidos e as demonstrações de inventário e finanças usam dados fictícios. O simulador considera implantação e operação no primeiro ano e permite ajustar a parcela do tempo que se converte em redução de gastos. Os resultados são ilustrativos. A troca de idioma restaura as premissas de exemplo.

## O que há aqui
- **Inventário operacional (demo 1):** solicitações fictícias, dimensionamento por bloco/dia versus capacidade, planejamento com checklists por bloco e transições de status com guardas (concluir exige checklist completo; iniciar exige carga dentro da capacidade). Trilha de eventos apenas em memória.
- **Gestão financeira (demo 2):** DRE hierárquica (grupos, subgrupos e linhas; sem total-raiz, que somaria categorias heterogêneas) e fluxo de caixa mensal por unidade fictícia, com cenários alternativos, margem operacional em percentual e reconciliação aritmética exibida (totais recalculados das linhas, nunca digitados).
- Filtros por bloco/status (demo 1) e cenário/unidade (demo 2), com botão **Redefinir** que restaura a fixture em memória e limpa o histórico de eventos da demonstração afetada (preservando o da outra).
- Navegação por links com foco de teclado ao abrir e fechar uma demo. Tabelas largas rolam dentro do próprio quadro, com sinal visual de rolagem e quadros focáveis — o documento não transborda em 390px ou 1280px.

## Executar
```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```
Não há etapa de build ou instalação. Requisito: qualquer navegador atual.

## Testar
```bash
node --test tests/*.test.js   # Node 18+; zero dependências
```
Cobertura: totais e reconciliação da DRE, saldo e acumulado do fluxo, filtros, transições com guardas, reset em memória, e checagem estática (CSP sem `unsafe-inline`, sem scripts/estilos/atributos inline, sem `fetch`/`eval`, sem recursos externos, sem campos de texto livre, workflows corretos, links externos restritos a GitHub e LinkedIn).

Smoke de navegador (desktop/mobile, teclado, overflow, margem, reset): roteiro reproduzível em [`dev-tests/README.md`](dev-tests/README.md) — **somente desenvolvimento**, fora do CI (o CI roda apenas os testes sem dependências). O roteiro completo inclui instalar o Chromium antes de rodar: `cd dev-tests && npm install && npx playwright install chromium --with-deps && npm run smoke` (com o site servido em `http://localhost:8000`).

## CI e publicação
- `.github/workflows/ci.yml`: roda os testes e a validação estática em push/PR. **Não faz deploy.**
- `.github/workflows/publish.yml`: publicação do Pages **somente manual** (`workflow_dispatch`), encadeando `testes → build → deploy-pages` — o deploy só acontece se os testes passarem. Fonte do Pages: **GitHub Actions** (não "Deploy from a branch", que publicaria push mesmo com CI falhando).
- Publicar exige autenticação GitHub da pessoa responsável; **nenhuma credencial está no pacote**. O uso do Pages está sujeito ao plano da conta e aos limites do serviço.
- As quatro ações diretas dos workflows estão fixadas por SHA, conforme ADR-001. Isso não fixa automaticamente as dependências transitivas dessas ações; atualizações exigem nova revisão upstream.

Instruções completas e rollback em [`docs/PUBLISHING.md`](docs/PUBLISHING.md); decisões em [`docs/ADR-001.md`](docs/ADR-001.md).

## Estrutura
```
index.html                  página única com links para as demos
assets/css/styles.css       estilo (sem framework)
assets/js/fix-*.js          fixtures sintéticas
assets/js/logica-*.js       lógica pura (testável em Node)
assets/js/app.js            UI (DOM puro, sem innerHTML)
tests/                      node --test, sem dependências
dev-tests/                  smoke Playwright (somente dev; node_modules não versionado)
docs/                       ADR-001 e PUBLISHING
.nojekyll                   exigido pelo GitHub Pages
.github/workflows/ci.yml    CI de testes (sem deploy)
.github/workflows/publish.yml  publicação manual com gate de testes
```

## Escopo e limites
- Nada de WhatsApp, ERP, Supabase, backend, login, anexos, uploads, PII, analytics ou campos de texto livre.
- Nenhum dado persiste: recarregar a página restaura o estado inicial.
- Não há simulação de segurança/login — a página não representa um sistema autenticado.
- Conteúdo público usa apenas a identidade "João Pedro Ferrari" e os perfis públicos do GitHub e LinkedIn, sem e-mail corporativo, organizações, clientes ou dados de terceiros.
- Valores, cenários e unidades são fictícios e rotulados como sintéticos; não há métricas de impacto reais.
- Acessibilidade: padrão mínimo implementado (semântica, foco visível, navegação por teclado, quadros roláveis rotulados). **Não houve auditoria de acessibilidade.**
- As demonstrações são independentes e usam dados sintéticos; elas não representam sistemas de produção e **não comprovam autoria dos projetos de origem**. Não há alegação de auditoria de direitos sobre qualquer material.
- CSP via `<meta>`: vale registrar que a diretiva `frame-ancestors` **não tem efeito em `<meta>`** (proteção contra enquadramento exigiria cabeçalho HTTP, fora do alcance de hospedagem estática sem servidor próprio).
- Licença: **a definir**; o pacote é distribuído sem LICENSE nesta versão. **A ausência de LICENSE não autoriza reutilização do código.**

## Versão
2.0.0 acrescenta o catálogo bilíngue. Para testar os links de idioma localmente, sirva as duas pastas pelo diretório pai comum, com os nomes portfolio e portfolio-en.
