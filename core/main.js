import { Game } from './game.js';

const game = new Game();
window.game = game; // útil para depurar no console

function fatal(html) {
  const el = document.createElement('div');
  el.id = 'fatal'; el.innerHTML = `<div>${html}</div>`;
  document.body.appendChild(el);
}

try {
  await game.loadModules(new URL('../modules.json', import.meta.url));
} catch (e) {
  console.error(e);
  fatal(`<b>Não foi possível iniciar o jogo.</b><br><br>Se você abriu o arquivo index.html com duplo clique, isso não funciona:
  o navegador bloqueia módulos locais. Rode um servidor local (veja o README) ou use o GitHub Pages.<br><br><small>${e.message}</small>`);
  throw e;
}

if (!game.loaded.includes('render')) {
  fatal(`<b>Módulo "render" não carregou.</b><br><br>Abra o jogo por um servidor (README) e confira a pasta modules/render.<br>Pressione F3 para ver o diagnóstico.`);
}

// F3: diagnóstico de módulos (útil para conferir se cada pasta foi encontrada)
const dbg = document.createElement('pre');
dbg.id = 'debug'; dbg.hidden = true;
document.body.appendChild(dbg);
function refreshDebug() {
  dbg.textContent =
    `Carregados (${game.loaded.length}): ${game.loaded.join(', ') || '-'}\n\n` +
    `Ainda não instalados (${game.absent.length}): ${game.absent.join(', ') || '-'}\n\n` +
    `Ignorados por dependência: ${game.skipped.map(s => `${s.id} (falta ${s.missing.join('+')})`).join(', ') || '-'}\n\n` +
    `Falhas: ${game.failed.map(f => `${f.id}: ${f.error.message}`).join(' | ') || '-'}`;
}
addEventListener('keydown', e => { if (e.code === 'F3') { e.preventDefault(); refreshDebug(); dbg.hidden = !dbg.hidden; } });
if (game.failed.length) { refreshDebug(); dbg.hidden = false; }

game.setMode(game.loaded.includes('menu') ? 'menu' : 'playing');
game.start();
