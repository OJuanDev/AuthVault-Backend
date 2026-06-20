# 🛡️ AuthVault — API Core

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

**AuthVault** é o núcleo de um microserviço de autenticação robusto, projetado para fornecer controle de sessões e identidade com segurança de nível enterprise. Esta é a **API Core** do projeto.

---

## 🖥️ Frontend de Exemplo
Para ver este microserviço em ação com uma interface moderna e funcional (Login, Logout, Gestão de Sessões), acesse o repositório do frontend:

👉 **[AuthVault-Frontend](https://github.com/OJuanDev/AuthVault-Frontend)**

---

## 🚀 Funcionalidades da API Core

- **🔐 Autenticação Segura**: Login e registro com hashing de senhas via Bcrypt.
- **🎟️ JWT com Chaves Assimétricas**: Utiliza RSA (PEM) para assinatura de tokens (Access & Refresh Tokens).
- **🌐 OAuth2 Integration**: Suporte nativo para login via **Google** e **GitHub**.
- **⏱️ Gestão de Sessões**: Controle granular de sessões ativas utilizando Redis.
- **🛡️ Rate Limiting**: Proteção contra ataques de força bruta integrada ao Redis.
- **📧 Fluxo de E-mail**: Recuperação de senha e notificações via SMTP/Nodemailer.
- **✅ Validação de Dados**: Esquemas de validação rigorosos com Zod.
- **🐳 Docker Ready**: Ambiente totalmente conteinerizado para facilitar o deploy.

---

## 🛠️ Tecnologias Utilizadas

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Banco de Dados:** MongoDB (via Mongoose)
- **Cache/Sessões:** Redis
- **Segurança:** JSON Web Tokens (JWT), Bcrypt, Express Rate Limit
- **Validação:** Zod
- **Social Auth:** Google Auth Library
- **Testes:** Jest & Supertest

---

## ⚙️ Instalação e Configuração

### Pré-requisitos

- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/)
- [Redis](https://redis.io/)
- [Docker](https://www.docker.com/) (Opcional)

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/ojuandev/AuthVault.git
   cd AuthVault
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**
   Copie o arquivo `.env.example` para `.env` e preencha as informações necessárias.
   ```bash
   cp .env.example .env
   ```

4. **Gere as chaves RSA (JWT):**
   Para a assinatura assimétrica, você precisa gerar as chaves `.pem`:
   ```bash
   openssl genrsa -out private.pem 2048
   openssl rsa -in private.pem -pubout -out public.pem
   ```

---

## 🌐 Configuração de Login Social (OAuth2)

Para que o login com Google e GitHub funcione, siga estas etapas e adicione as chaves ao seu arquivo `.env`:

### 🔵 Google
1. Vá ao [Google Cloud Console](https://console.cloud.google.com/).
2. Crie um projeto e em **Credenciais**, crie um **ID do cliente OAuth** para "Aplicativo da Web".
3. Adicione `http://localhost:3000` em **Origens JavaScript autorizadas**.
4. Salve o `GOOGLE_CLIENT_ID` no seu `.env`.

### 🌑 GitHub
1. No GitHub, vá em **Settings > Developer Settings > OAuth Apps**.
2. Clique em **New OAuth App**.
3. Em **Authorization callback URL**, coloque a URL do seu frontend (ex: `http://localhost:3000`).
4. Salve o `GITHUB_CLIENT_ID` e o `GITHUB_CLIENT_SECRET` no seu `.env`.

---

## 📦 Executando com Docker

Se você prefere usar Docker, o projeto já conta com um `docker-compose.yml` pré-configurado:

```bash
# Sobe o banco de dados, o redis e a aplicação
docker-compose up --build
```

A aplicação estará disponível em `http://localhost:3000`.

---

## 🧪 Executando Testes

O projeto utiliza **Jest** com suporte a módulos ES:

```bash
npm test
```

---

## 📄 Estrutura de Pastas

```bash
src/
├── app.js         # Entrada da aplicação
├── config/        # Configurações de DB, Redis, etc.
├── controllers/   # Lógica das rotas
├── middlewares/   # Auth, Rate limiting, Debugging
├── models/        # Esquemas do Mongoose
├── services/      # Lógica de negócio (Auth, User, Email)
├── utils/         # Helpers e validadores
└── tests/         # Testes de integração e unitários
```

---


## 📝 Licença

Distribuído sob a licença MIT. Veja `LICENSE` para mais informações.

---

<p align="center">
  Desenvolvido com ❤️ por <a href="https://github.com/ojuandev">Juan</a>
</p>
