# Reinos Perdidos — RPG 2D pixel art em HTML

Jogo single player que roda no navegador (HTML + JavaScript puro, sem build e sem dependências).
Tudo é desenhado por código: nenhum arquivo de imagem é necessário.

## Como rodar

**Local (Windows/PowerShell):**
```powershell
cd caminho\para\reinos-perdidos
python -m http.server 8000
```
Abra http://localhost:8000. (Abrir o `index.html` com duplo clique **não funciona**: o navegador bloqueia módulos locais.
Alternativas: extensão *Live Server* do VS Code, ou `npx serve`.)

**Online (recomendado): GitHub Pages**
1. Crie um repositório no GitHub e envie o conteúdo desta pasta (a raiz do repositório deve conter `index.html`).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. O jogo fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`. A cada novo commit ele atualiza sozinho.

## Como as etapas se encaixam

Cada tema é uma pasta em `modules/`. O arquivo `modules.json` já lista **todas** as pastas planejadas das 10 etapas.
O jogo carrega as que existem e ignora as que ainda não foram adicionadas, então para instalar uma etapa nova basta
**copiar a(s) pasta(s) dela para dentro de `modules/`** (e substituir arquivos se eu avisar). Nada precisa ser editado.

Pressione **F3** no jogo para ver quais módulos foram carregados, quais ainda não existem e se algum falhou.

Detalhes técnicos do contrato entre módulos: `docs/CONTRATOS.md`.

## Controles
WASD mover · roda do mouse ou + / − zoom · botão SALVAR no HUD · F3 diagnóstico.
Salvamento automático a cada 20 s, ao trocar de aba e ao fechar. Dados em `localStorage` do navegador.
