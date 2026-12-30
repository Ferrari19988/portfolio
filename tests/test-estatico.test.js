'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const linkedIn = 'https://www.linkedin.com/in/jo%C3%A3o-pedro-ferrari/';
const github = 'https://github.com/Ferrari19988';
const RAIZ = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const cssDir = path.join(RAIZ, 'assets/css');
const css = fs.readdirSync(cssDir).filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync(path.join(cssDir, f), 'utf8')).join('\n');
const jsDir = path.join(RAIZ, 'assets/js');
const js = fs.readdirSync(jsDir).map(f => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');

test('CSP restritiva presente, sem unsafe-inline e com connect-src none', () => {
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(m, 'meta CSP encontrada');
  const csp = m[1];
  assert.ok(csp.includes("script-src 'self'"));
  assert.ok(csp.includes("style-src 'self'"));
  assert.ok(csp.includes("connect-src 'none'"));
  assert.ok(!csp.includes('unsafe-inline'));
});

test('sem scripts ou estilos inline no HTML', () => {
  assert.ok(!/<script(?![^>]*src=)[^>]*>/i.test(html), 'todo <script> tem src');
  assert.ok(!/<style[\s>]/i.test(html), 'sem <style> inline');
  assert.ok(!/\son[a-z]+\s*=/i.test(html), 'sem handlers inline (on…)');
  assert.ok(!/<(img|iframe|embed|object)[\s>]/i.test(html), 'sem elementos que carregam mídia externa');
});

test('sem referências a rede externa em HTML, CSS e JS', () => {
  for (const [nome, conteudo] of [['html', html], ['css', css], ['js', js]]) {
    assert.ok(!/https?:\/\//i.test(conteudo.replace(/<a [^>]*href="(https?:\/\/[^"]+)"[^>]*>/g, (tag, href) =>
      nome === 'html' && [github, linkedIn].includes(href) ? tag.replace(href, '') : tag)), `${nome} sem URLs externas`);
  }
});

test('sem fetch, eval, WebSocket, import dinâmico ou storage', () => {
  for (const padrao of [/\bfetch\s*\(/, /\beval\s*\(/, /XMLHttpRequest/, /\bWebSocket\b/, /localStorage|sessionStorage/, /indexedDB/]) {
    assert.ok(!padrao.test(js), 'JS sem ' + padrao);
    assert.ok(!padrao.test(html), 'HTML sem ' + padrao);
  }
  assert.ok(!/import\s*\(/.test(js), 'sem import() dinâmico');
});

test('sem campos de texto livre na página', () => {
  assert.ok(!/<(input[^>]*type=["'](?:text|email|tel|url|search)|textarea)/i.test(html), 'só checkboxes/selects/botões');
});

test('links externos limitados ao GitHub e LinkedIn de João Pedro Ferrari', () => {
  const links = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(new Set(links), new Set([github, linkedIn]));
  assert.equal(links.filter(l => l === linkedIn).length, 3);
  assert.match(html, /<header[\s\S]*?class="linkedin"[^>]+rel="noopener noreferrer">LinkedIn/);
  const file = html.match(/href="(assets\/Ferrari-(?:PT|EN)\.pdf)"/)[1];
  assert.ok(fs.readFileSync(path.join(RAIZ, file), 'latin1').includes('/URI (' + linkedIn + ')'));
});

test('CI roda testes e NÃO faz deploy (sem páginas, sem deploy-pages)', () => {
  const ci = fs.readFileSync(path.join(RAIZ, '.github/workflows/ci.yml'), 'utf8');
  assert.ok(ci.includes('node --test tests/*.test.js'));
  assert.ok(!/deploy-pages|upload-pages-artifact|pages:\s*write/i.test(ci), 'ci.yml sem deploy');
  assert.ok(!ci.includes('secrets.'), 'ci.yml sem secrets');
});

test('workflow de publicação é somente manual e tem gate de testes', () => {
  const pub = fs.readFileSync(path.join(RAIZ, '.github/workflows/publish.yml'), 'utf8');
  assert.ok(pub.includes('workflow_dispatch'));
  assert.ok(!pub.includes('push:'), 'publicação não dispara em push');
  assert.ok(/needs:\s*testes/.test(pub), 'build depende de testes');
  assert.ok(/needs:\s*build/.test(pub), 'deploy depende de build');
  assert.ok(pub.includes('github-pages'), 'environment github-pages');
  const jobPerms = pub.match(/permissions:[^\n]*(\n[^\n]*)*?(?=\s+- uses|\s+steps:|\s+runs-on)/g) || [];
  assert.ok(/permissions:\s*\n\s*pages: write/.test(pub), 'deploy com pages: write');
  assert.ok(!pub.includes('secrets.'), 'publish sem secrets');
});

test('UI não usa atributo style inline no app.js (CSP sem unsafe-inline)', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'assets/js/app.js'), 'utf8');
  assert.ok(!/\bel\(\s*['"][a-z]+['"]\s*,\s*\{[^}]*\bstyle:/s.test(app), 'sem atributo style inline em el()');
  assert.ok(!/setAttribute\(\s*['"]style['"]/s.test(app), 'sem setAttribute de style');
});

test('README não promete custo zero garantido nem ausência de deploy workflow', () => {
  const readme = fs.readFileSync(path.join(RAIZ, 'README.md'), 'utf8');
  assert.ok(!/custo zero/i.test(readme));
  assert.ok(/somente manual|só manual/i.test(readme));
  assert.ok(/workflow_dispatch/.test(readme));
});

test('workflows usam Node 22 (versão executada) e ações pinadas por SHA', () => {
  const ci = fs.readFileSync(path.join(RAIZ, '.github/workflows/ci.yml'), 'utf8');
  const pub = fs.readFileSync(path.join(RAIZ, '.github/workflows/publish.yml'), 'utf8');
  for (const [nome, conteudo] of [['ci.yml', ci], ['publish.yml', pub]]) {
    assert.ok(/node-version:\s*22/.test(conteudo), nome + ' com Node 22');
  }
  const uses = [...ci.matchAll(/uses:\s*(\S+)@(\S+)/g), ...pub.matchAll(/uses:\s*(\S+)@(\S+)/g)];
  assert.ok(uses.length >= 4, 'quatro ou mais ações referenciadas');
  uses.forEach(([_, acao, ref]) => {
    assert.match(ref, /^[0-9a-f]{40}$/, 'ação pinada por SHA: ' + acao + '@' + ref);
  });
});

test('sem claims de originariedade em HTML e docs', () => {
  const adr = fs.readFileSync(path.join(RAIZ, 'docs/ADR-001.md'), 'utf8');
  assert.ok(!/código é original/i.test(adr), 'ADR sem claim de originalidade');
  const pub = fs.readFileSync(path.join(RAIZ, 'docs/PUBLISHING.md'), 'utf8');
  assert.ok(pub.includes('Unpublish site'), 'rollback via Unpublish site');
  assert.ok(!/Delete deployment/i.test(pub), 'runbook sem deleção de deployment');
});

test('aviso de dados sintéticos visível na página', () => {
  assert.ok(html.includes('dados sintéticos') || html.includes('Dados sintéticos'));
  assert.ok(!html.includes('do zero'), 'sem claim de autoria');
  const idx = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  assert.ok(idx.includes('Versão 2.2.0'), 'versão 2.2.0 no rodapé');
  assert.ok(html.includes('não são sistemas de produção nem cópias dos originais'));
});

test('Project catalog has matching stable links, filters and translated content', () => {
  const cards = [...html.matchAll(/<article class="project" id="(p\d+)" data-area="([^"]+)" data-tech="([^"]+)">([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length, 57);
  assert.equal(new Set(cards.map(c => c[2])).size, 8);
  assert.equal(new Set(cards.map(c => c[4].match(/<h3>(.*?)<\/h3>/)[1])).size, cards.length);
  cards.forEach(([, id, area, tech, body], i) => {
    assert.equal(id, 'p' + String(i + 1).padStart(2, '0'));
    assert.ok(html.includes('<option value="' + area + '">'));
    tech.split(',').forEach(tag => assert.ok(html.includes('<option>' + tag + '</option>')));
    assert.ok(body.includes('href="#' + id + '"'));
    assert.match(body, /<details><summary>[^<]+<\/summary><p>[^<]+<\/p><\/details>/);
  });
  assert.ok(html.includes('id="language" href="../portfolio-en/"'));
  assert.doesNotMatch(html, /role="tab(list|panel)?"/);
  for (const anchor of ['desk','crm','kanban','messaging','order','inventory','finance']) {
    assert.ok(html.includes('href="#' + anchor + '"'));
  }
  assert.equal((html.match(/class="showcase /g) || []).length, 2);
  assert.ok(!/\.innerHTML|insertAdjacentHTML|document\.write/.test(js));
});

test('Featured demos have local previews and their entry points are available', () => {
  for (const demo of ['desk','crm']) {
    assert.ok(html.includes('id="demo-'+demo+'"'));
    assert.ok(css.includes('../img/'+demo+'.jpg'));
    assert.ok(fs.statSync(path.join(RAIZ,'assets/img',demo+'.jpg')).size > 1000);
  }
  assert.ok(html.includes('assets/js/crm.js'));
  assert.ok(html.includes('assets/css/showroom.css'));
});
