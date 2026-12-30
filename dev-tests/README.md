# dev-tests — smoke de navegador (somente DEV)

Ferramentas de desenvolvimento: **não são dependências do site nem entram no CI** (o CI roda apenas `node --test`, sem dependências).

## Rodar o smoke Playwright
```bash
cd dev-tests
npm install        # instala Playwright FORA do pacote (node_modules não é versionado)
npx playwright install chromium --with-deps
npm run smoke      # espera o site servido em http://localhost:8000
```
Em outro terminal, sirva o site antes:
```bash
python3 -m http.server 8000   # na raiz do repositório
```
Saída esperada: lista de checagens PASS/FAIL, screenshots `smoke-desktop.png` / `smoke-mobile.png` e código de saída 0.

## O que o smoke cobre
CSP sem `unsafe-inline`; filtros e reset das duas demos; guarda de transição bloqueando item sem janela; conclusão após checklist completo com checkbox terminal desabilitado; reset que limpa o histórico da demo afetada preservando a outra; DRE sem total-raiz e margem operacional em percentual pt-BR; reconciliação exibida; navegação de abas por teclado (setas/Home/End com roving tabindex); ausência de overflow do documento em 390px e 1280px; colunas das tabelas largas alcançáveis via rolagem interna do quadro; zero requisições externas e zero erros de console.
