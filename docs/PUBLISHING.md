# Publicação manual na conta `Ferrari19988` — NÃO executada neste pacote

Estas instruções descrevem o passo a passo para a pessoa responsável publicar. **Nenhuma etapa foi executada por aqui**: não há credenciais, push ou deploy neste fluxo. Publicar exige autenticação GitHub da pessoa responsável — nenhuma credencial está incluída no pacote. O uso do GitHub Pages está sujeito ao plano da conta e aos limites do serviço.

## 1. Executar localmente (antes de publicar)
```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## 2. Testar
```bash
node --test tests/*.test.js      # Node 18+; zero dependências
# opcional (dev, fora do CI): smoke de navegador
cd dev-tests && npm install && npx playwright install chromium --with-deps && npm run smoke
# mantenha o servidor aberto em outro terminal; roteiro em dev-tests/README.md
```

## 3. Publicar (manual, com gate de testes)
1. Crie um repositório **público** novo na conta `Ferrari19988` (por exemplo, `portfolio`) e faça push de **todos** os arquivos deste pacote, incluindo `.nojekyll`, `.github/workflows/ci.yml` e `.github/workflows/publish.yml`.
2. **Antes da primeira publicação:** confira a conta, o conteúdo e as permissões do workflow. As quatro ações diretas de `publish.yml` já estão fixadas por SHA; não é necessário refazer esse pin para este pacote. Os comentários indicam a versão de referência. Dependências transitivas não são integralmente fixadas por esse mecanismo; atualizações dos SHAs exigem nova conferência upstream.
3. No GitHub: **Settings → Pages → Build and deployment → Source: "GitHub Actions"** (não usar "Deploy from a branch": com ele, um push publica mesmo se o CI falhar).
4. Rode manualmente: **Actions → "Publicar site (manual)" → Run workflow**. O workflow encadeia `testes → build → deploy`; se os testes falharem, o deploy não acontece.
5. Confira a URL do environment `github-pages` e valide o conteúdo publicado (aviso de dados sintéticos visível; aba Network do navegador mostra apenas arquivos do próprio domínio).

## 4. Rollback
- **Reverter conteúdo:** `git revert <hash>` e push; depois rode o workflow de publicação manual novamente para republicar. (A publicação é uma artefato do Actions, não o push em si.)
- **Tirar do ar:** **Settings → Pages → Unpublish site** (ou desabilitar a publicação por Actions no mesmo painel). Não conte com a deleção de registros em Deployments: apagar um registro de deployment não comprova que o site saiu do ar.

## 5. Escopo e limites
- Nenhuma credencial, secret ou token é incluído no pacote; a autenticação de publicação é da conta GitHub de quem opera o workflow.
- O CI normal (`ci.yml`) roda apenas testes e validação estática — **sem deploy**. O único caminho de publicação é o workflow manual `publish.yml`, condicionado a testes.
- Licença: **a definir** — o repositório deve nascer sem LICENSE até decisão explícita.
- Acessibilidade implementada até o padrão mínimo descrito no README; **não houve auditoria de acessibilidade**.
