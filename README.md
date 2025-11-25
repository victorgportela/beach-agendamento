# 🏖️ Beach Time - Sistema de Agendamento

Sistema completo de agendamento de quadras de beach tennis com frontend Vue.js e backend Node.js.

## ✅ Funcionalidades Implementadas

### 🎯 **Agendamento de Quadras**
- 📅 **Calendário semanal** com navegação entre semanas
- ⏰ **Horários de funcionamento**: 16:00 às 22:00
- 💰 **Preços diferenciados**: R$ 40,00 (16-18h) | R$ 50,00 (18-22h)
- 🏖️ **6 quadras disponíveis**: Crescer, Exata, Fórmula Animal, Laisa Borges, Tron, 60 Minutos
- ✅ **Seleção múltipla** de quadras simultâneas
- 🎨 **Sistema de cores**: Verde (disponível) | Vermelho (ocupado) | Amarelo (selecionado)

### 👥 **Gestão de Usuários**
- 🔐 **Autenticação JWT** com login/register
- 👤 **Sistema de roles**: Admin e User
- 📋 **Gerenciamento** de agendamentos pessoais
- ❌ **Cancelamento** de agendamentos

### 📢 **Sistema de Avisos**
- 📝 **Avisos administrativos**
- ✏️ **CRUD completo** para admins
- 📱 **Exibição** na página principal

## 🚀 Como Executar

### **Pré-requisitos**
- Node.js 20+ 
- npm ou yarn

### **Passo 1: Instalar Dependências**
```bash
# Frontend
npm install

# Backend
cd backend
npm install
cd ..
```

### **Passo 2: Configurar Ambiente**
```bash
# Backend já configurado com:
# PORT=3001
# JWT_SECRET=beach-time-secret-key
# CORS=http://localhost:5174
```

### **Passo 3: Iniciar Servidores**

**Opção 1: Manual**
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
npm run dev
```

**Opção 2: Automático**
```bash
chmod +x start-dev.sh
./start-dev.sh
```

### **Passo 4: Acessar**
- 🌐 **Frontend**: http://localhost:5174
- 🔧 **Backend API**: http://localhost:3001
- 📅 **Agendamento**: http://localhost:5174/agendamento

## 🔐 Login Padrão

### **Usuário Admin**
- **Email**: admin@beachtime.com
- **Senha**: password

### **Criar Novo Usuário**
- Acesse a página de login
- Clique em "Criar conta"
- Preencha os dados

## 📡 API Endpoints

### **Autenticação**
- `POST /api/auth/register` - Criar usuário
- `POST /api/auth/login` - Login
- `GET /api/auth/verify` - Verificar token

### **Quadras e Agendamentos**
- `GET /api/quadras` - Listar quadras
- `GET /api/horarios-config` - Configuração de horários/preços
- `GET /api/disponibilidade` - Verificar disponibilidade
- `POST /api/agendamentos` - Criar agendamento
- `GET /api/agendamentos` - Listar agendamentos do usuário
- `DELETE /api/agendamentos/:id` - Cancelar agendamento

### **Avisos**
- `GET /api/avisos` - Listar avisos
- `POST /api/avisos` - Criar aviso (admin)
- `DELETE /api/avisos/:id` - Deletar aviso (admin)

## 🏗️ Estrutura do Projeto

```
beach-agendamento/
├── 📁 src/                 # Frontend Vue.js
│   ├── views/             # Páginas
│   │   ├── HomeView.vue   # Página principal
│   │   ├── AuthView.vue   # Login/Register
│   │   └── AgendamentoView.vue # Agendamento
│   ├── router/            # Rotas Vue
│   └── assets/            # Imagens e estilos
├── 📁 backend/            # Backend Node.js
│   ├── server.js          # Servidor principal
│   ├── package.json       # Dependências
│   └── .env              # Variáveis de ambiente
├── 📁 public/             # Arquivos estáticos
│   └── images/           # Imagens das quadras
├── start-dev.sh          # Script de desenvolvimento
└── README.md            # Este arquivo
```

## 🎨 Tecnologias Utilizadas

### **Frontend**
- ⚡ **Vue.js 3** - Framework JavaScript
- 🛣️ **Vue Router** - Sistema de rotas
- 🎯 **TailwindCSS** - Framework CSS
- 📱 **DaisyUI** - Componentes UI

### **Backend**
- 🚀 **Node.js** - Runtime JavaScript
- 🌐 **Express.js** - Framework web
- 🔐 **JWT** - Autenticação
- 🔒 **bcrypt** - Hash de senhas
- 🌍 **CORS** - Compartilhamento entre origens

## 📊 Armazenamento de Dados

### **Atualmente**
- 💾 **In-memory storage** (para desenvolvimento)
- ⚡ **Dados voláteis** (perdidos ao reiniciar servidor)

### **Para Produção**
- 🗄️ **PostgreSQL** (recomendado)
- 📱 **MongoDB** (alternativa)
- 📁 **JSON Files** (simples)

## 🚀 Deploy

### **Frontend (Vercel/Netlify)**
```bash
npm run build
# Deploy da pasta /dist
```

### **Backend (Heroku/Railway)**
```bash
# Configurar variáveis de ambiente
# PORT=process.env.PORT || 3001
# JWT_SECRET=process.env.JWT_SECRET
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push (`git push origin feature/nova-funcionalidade`)
5. Pull Request

## 📝 Licença

MIT License - Copyright (c) 2025 Beach Time

## 🎯 Status do Projeto

✅ **Sistema completo e funcional**  
✅ **6 quadras configuradas**  
✅ **Agendamento funcionando**  
✅ **Autenticação implementada**  
✅ **Interface responsiva**  

---

**Desenvolvido com ❤️ para a comunidade beach tennis** 🏖️🎾

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
