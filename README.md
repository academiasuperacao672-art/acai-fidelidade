# 🍇 Fidelidade Açaí — Plataforma de Fidelidade Digital

Sistema completo de fidelização para comércio de açaí: clientes acumulam pontos a cada compra e trocam por cupons e brindes; o administrador controla clientes, produtos, regras de pontuação, cupons e acompanha relatórios.

Baseado no PRP — Projeto de Requisitos do Produto do sistema.

## ✨ Funcionalidades

**Cliente**
- Cadastro e login seguro (senha criptografada + JWT)
- Visualização do saldo de pontos em tempo real
- Histórico de compras e pontos acumulados
- Catálogo de cupons/brindes disponíveis
- Resgate de cupons conforme pontuação
- Histórico de resgates

**Administrador**
- Dashboard com métricas (clientes, vendas, faturamento, pontos, resgates)
- Gestão de clientes (editar, ativar/desativar, excluir)
- Gestão de produtos e regras de pontuação
- Registro manual de compras (gera pontos automaticamente)
- Gestão de cupons e brindes
- Histórico completo de resgates realizados
- Relatórios: clientes mais ativos e cupons mais usados

## 🧱 Stack Tecnológica

| Camada       | Tecnologia                          |
|--------------|--------------------------------------|
| Frontend     | HTML5, CSS3, JavaScript puro (responsivo) |
| Backend      | Node.js + Express (API RESTful)      |
| Autenticação | JWT + bcrypt (hash de senha)         |
| Banco de dados | PostgreSQL                         |
| Hospedagem   | GitHub (código) + Render (deploy)    |

## 📁 Estrutura do Projeto

```
acai-fidelidade/
├── server.js                # Ponto de entrada da aplicação
├── package.json
├── render.yaml               # Blueprint de deploy automático no Render
├── .env.example               # Modelo de variáveis de ambiente
├── database/
│   ├── schema.sql             # Script de criação das tabelas
│   ├── migrate.js             # Executa o schema.sql no banco
│   └── seed.js                # Cria o usuário administrador inicial
├── src/
│   ├── config/db.js           # Conexão com o PostgreSQL
│   ├── middleware/auth.js     # Autenticação JWT e verificação de admin
│   ├── controllers/           # Regras de negócio (RF01 a RF08)
│   └── routes/                # Rotas da API
└── public/                    # Frontend (servido como arquivos estáticos)
    ├── index.html              # Login
    ├── cadastro.html            # Cadastro de cliente
    ├── cliente.html              # Painel do cliente
    ├── admin.html                 # Painel administrativo
    ├── css/style.css
    └── js/
```

## 🗄️ Modelo de Dados

- **usuarios** — id, nome, email, senha_hash, tipo (admin/cliente), pontos, ativo
- **produtos** — id, nome, valor, pontos_gerados, ativo
- **compras** — id, id_usuario, valor_total, pontos_gerados, data
- **cupons** — id, nome, descricao, pontos_necessarios, validade, ativo
- **resgates** — id, id_usuario, id_cupom, pontos_utilizados, data

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js 18+
- PostgreSQL instalado (local ou em nuvem)

### Passo a passo

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite o .env e informe sua DATABASE_URL e um JWT_SECRET forte

# 3. Criar as tabelas no banco de dados
npm run migrate

# 4. (Opcional) Criar o usuário administrador padrão
node database/seed.js
# Login: admin@acai.com | Senha: admin123 — troque a senha depois do primeiro acesso

# 5. Iniciar o servidor
npm start
# Ou, em modo desenvolvimento com reinício automático:
npm run dev
```

Acesse `http://localhost:3000` no navegador.

## ☁️ Deploy no GitHub + Render

### 1. Subir o código para o GitHub

```bash
git init
git add .
git commit -m "Primeira versão do sistema de fidelidade"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/acai-fidelidade.git
git push -u origin main
```

### 2. Publicar no Render

**Opção A — Deploy automático com Blueprint (recomendado)**

1. Acesse [render.com](https://render.com) e conecte sua conta do GitHub.
2. Clique em **New +** → **Blueprint**.
3. Selecione o repositório `acai-fidelidade`. O Render vai ler o arquivo `render.yaml` e criar automaticamente o **Web Service** e o **banco PostgreSQL**, já conectados.
4. Aguarde o build e o deploy finalizarem.
5. Rode a migração do banco uma única vez, pelo **Shell** do serviço no painel do Render:
   ```bash
   npm run migrate
   node database/seed.js
   ```

**Opção B — Deploy manual**

1. No painel do Render, crie um **PostgreSQL** (New + → PostgreSQL) e copie a `Internal Database URL`.
2. Crie um **Web Service** (New + → Web Service) apontando para o repositório do GitHub.
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Em **Environment**, adicione as variáveis:
   - `DATABASE_URL` → a URL do banco criado no passo 1
   - `JWT_SECRET` → uma chave secreta forte
   - `NODE_ENV` → `production`
5. Após o primeiro deploy, abra o **Shell** do serviço e rode `npm run migrate` (e opcionalmente `node database/seed.js`).

## 🔐 Segurança implementada

- Senhas criptografadas com bcrypt (nunca armazenadas em texto puro)
- Autenticação via token JWT com expiração configurável
- Middleware de controle de acesso por perfil (admin/cliente)
- Consultas parametrizadas (proteção contra SQL Injection)
- Transações no banco para operações críticas (compras e resgates)

## 🔭 Possíveis evoluções futuras

- Aplicativo mobile (Android/iOS)
- Leitura de QR Code para registrar compras
- Integração com meios de pagamento
- Ranking de clientes e gamificação
- Notificações push e campanhas promocionais

## 📄 Licença

Projeto de uso livre para fins acadêmicos ou comerciais, conforme necessidade do estabelecimento.
