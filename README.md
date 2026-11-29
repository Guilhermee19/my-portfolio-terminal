# I_AM_GUI — Portfólio em estilo terminal

> Meu portfólio pessoal com cara de terminal CRT de fósforo verde: HUD, scanlines, sequência de boot e um terminal interativo cheio de comandos, easter eggs e dois jogos de fliperama com placar online.

🔗 **Acesse o projeto:** [iamgui.dev](https://iamgui.dev)

![Tela inicial](docs/screenshots/home.png)

---

## Sobre o projeto

O site é uma página única feita em Next.js com seis seções: **Sobre**, **Stack**, **Serviços**, **Projetos**, **Certificados** e **Contato**. Todo o conteúdo (perfil, projetos, stack, linha do tempo, serviços e linhas do boot) fica em um só arquivo, `lib/data.ts`. O resto é a interface.

### 🖥️ Visual de terminal CRT
- Grade de fundo, scanlines, brilho e título listrado feitos só com CSS, sem imagens.
- Sequência de **boot** na primeira visita da sessão (`sessionStorage`). Um script inline no `layout.tsx` evita o flash para quem já passou pelo boot.
- HUD com barra superior, barra inferior e trilhos laterais. Os títulos das seções se "decodificam" ao entrar na tela.
- `prefers-reduced-motion` desliga as animações.

### ⌨️ Terminal interativo
Abre pelo botão `>_` da barra superior, pelo botão **ABRIR TERMINAL** ou pela tecla `~`. Fecha com `ESC`, e as setas ↑↓ percorrem o histórico (salvo no `localStorage`).

![Comando help](docs/screenshots/terminal-help.png)

- **Básicos:** `help`, `whoami`, `ls`, `cat <arquivo>`, `history`, `projetos`, `certificados`, `contato`, `clear`, `exit`.
- **Shell de mentira** (`lib/commands.ts`): `pwd`, `uname -a`, `neofetch`, `top`, `df -h`, `ps aux`, `git status`, `docker ps`, `npm i <pacote>` (com barra de progresso) e vários outros.
- **Referências geek e IAs** (`lib/refs.ts`): `claude`, `chatgpt`, `batman`, `42`, `hal`, `delorean`…
- **Telas cheias**: `matrix`, `gohorse`, `code .` (editor falso com o CSS do site), `creeper`, `lost`, `404`, `bug` e `shutdown`.
- **Acesso root:** `iamgui login` pede uma senha e, depois de liberado, o `help` mostra a lista completa de comandos escondidos.

![Comando neofetch](docs/screenshots/terminal-neofetch.png)

### 🎨 Temas e feriados
- `theme <cor>` repinta o site inteiro: `verde`, `ambar`, `ciano`, `magenta`, `sangue` ou `mono`. Só a variável `--color-grn` muda; o resto da paleta deriva dela com `color-mix`. A escolha fica salva entre visitas.
- `halloween`, `natal`, `anonovo`, `pascoa`, `nerd`, `programador` e `futuro` ligam temas de feriado com efeitos animados (`components/fx/`). O mesmo comando desliga.

![Comando theme ambar](docs/screenshots/terminal-theme.png)

### 🕹️ Fliperama
- `snake` e `tetris` (no estilo do Game Boy: monocromático, sem ghost e sem hold, com hard drop e wall kick). Funcionam com teclado e com toque no celular.
- No game over, o jogador escolhe um código de até 5 caracteres para o placar. `scores` mostra o topo dos dois jogos.
- O placar é gravado em um json-server pela rota `/api/scores`. Se o servidor não responder, o jogo usa um placar local no `localStorage`.

### 📊 Projetos, certificados e contadores
- Cards de projeto e de certificado com popup de detalhe. As imagens passam por um filtro de "tubo CRT"; o hover (ou o botão **VER ORIGINAL**) mostra o arquivo original. Sem imagem, o card mostra o placeholder `NO SIGNAL`.
- Contador de acessos no hero (total, semana e visitantes únicos), via `/api/visits`. Usa um id anônimo no `localStorage` e conta um acesso por sessão; em `localhost` não conta.
- O número de repositórios públicos vem da API do GitHub, lido no servidor e revalidado a cada hora. Se a API falhar, fica o valor de `lib/data.ts`.

---

## Tecnologias utilizadas

| Categoria | Tecnologia |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) + [React 19](https://react.dev/) |
| Linguagem | [TypeScript 5](https://www.typescriptlang.org/) |
| Estilo | [Tailwind CSS 4](https://tailwindcss.com/) |
| Animações | [Motion](https://motion.dev/) |
| Efeito de neve | PixelSnow do [React Bits](https://reactbits.dev) (licença MIT + Commons Clause) |
| Placar e visitas | [json-server](https://github.com/typicode/json-server) externo, acessado pelas rotas `/api/*` |
| Testes | Test runner nativo do [Node.js](https://nodejs.org/api/test.html) |

---

## Estrutura

```
app/
├── page.tsx              # Página única com as seis seções (server component)
├── layout.tsx            # Metadados e script inline que restaura tema/boot sem flash
├── globals.css           # Tema, grade, scanlines e utilities (brk, panel, glow, striped...)
├── not-found.tsx         # 404 reaproveitando a tela do comando `404`
└── api/
    ├── scores/route.ts   # Ponte para o placar no json-server (valida e grava)
    └── visits/route.ts   # Ponte para o contador de acessos
components/
├── terminal.tsx          # O terminal: comandos, histórico, root e telas cheias
├── boot-screen.tsx       # Sequência de boot
├── hud.tsx               # Barras e trilhos do HUD
├── arcade.tsx            # Partes comuns aos jogos (game over, código, placar)
├── snake.tsx / tetris.tsx
├── matrix.tsx, gohorse.tsx, vscode.tsx, creeper.tsx, lost.tsx
├── project-grid.tsx, certificates.tsx, modal.tsx, crt-image.tsx
└── fx/                   # Efeitos dos temas de feriado
lib/
├── data.ts               # Todo o conteúdo do portfólio
├── commands.ts           # Saídas dos comandos de shell
├── refs.ts               # Respostas das referências geek e das IAs
├── holidays.ts           # Temas de feriado e datas
├── tetris.ts, scores.ts, visits.ts, github.ts, decrypt.ts
└── *.test.ts             # Testes das regras puras
public/
├── certs/                # Imagens e PDFs dos certificados
└── projects/             # Screenshots dos projetos
```

Para editar o conteúdo, mexa em `lib/data.ts`. Imagens novas vão em `public/certs/` ou `public/projects/` e são referenciadas no próprio `data.ts`.

---

## Como rodar localmente

Pré-requisitos: **Node.js 22** ou mais recente (os testes usam `--experimental-strip-types`).

```bash
# Clonar o repositório
git clone https://github.com/Guilhermee19/my-portfolio-terminal.git
cd my-portfolio-terminal

# Instalar as dependências
npm install

# Subir o servidor de desenvolvimento
npm run dev
```

Depois, abra `http://localhost:3000`.

### Variáveis de ambiente

Copie o `.env.example` para `.env.local`. A única variável é `JSON_SERVER_URL`, a base do json-server que guarda o placar e as visitas. Se o json-server não responder, o site continua funcionando: os jogos caem no placar local e os contadores mostram `----`.

### Outros comandos

| Comando | Descrição |
| --- | --- |
| `npm run build` | Gera a versão de produção |
| `npm start` | Sobe a versão de produção (depois do build) |
| `npm test` | Roda os testes de `lib/` (tetris, placar, visitas, feriados, decrypt) |

---

## Autor

Desenvolvido por **[Guilherme](https://github.com/Guilhermee19)**.
