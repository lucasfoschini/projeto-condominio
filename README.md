# CondoGest — Sistema de Gestão de Condomínio 🏢

O **CondoGest** é uma aplicação completa (Full-Stack) voltada para a gestão e administração de condomínios residenciais. Construído com foco em organização e Clean Architecture, o sistema atende as demandas do síndico e facilita a comunicação entre os moradores.

## 🚀 Funcionalidades Principais

- **Autenticação e Permissões:** Controle de acesso baseado em papéis (Admin, Síndico, Subsíndico, Condômino).
- **Dashboard:** Visão geral rápida com estatísticas do condomínio.
- **Gestão de Condôminos e Unidades:** Cadastro completo com vinculação de moradores aos seus respectivos apartamentos.
- **Sorteio e Atribuição de Garagens:**
  - Vagas **Fixas** exclusivas para o Síndico e Subsíndico.
  - Vagas **Pré-determinadas** para moradores com apenas 1 veículo.
  - **Sorteio Automático (Fisher-Yates)** para moradores com 2 ou mais veículos, com entrega exata do número de vagas e agrupadas sequencialmente!
- **Gestão de Reservas (Salão de Festas):** Sistema que impede conflito de horários no agendamento do salão.
- **Controle de Utensílios:** Cadastro de bens e utensílios, indicando quantidade e estado (Disponível, Em manutenção, Emprestado).
- **Chat Geral (Tempo Real):** Comunicação em tempo real entre os moradores através de WebSockets.
- **Geração de Documentos:** Possibilidade de impressão direta da pauta de reservas e da relação de utensílios via layout preparado para impressão A4.

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React.js (Vite)**
- **React Router** para navegação e rotas protegidas (PrivateRoutes)
- CSS Vanilla Customizado (`index.css`), utilizando variáveis nativas para Design System (Dark Mode nativo).

### Backend
- **Node.js + Express** para a construção da API RESTful.
- **SQLite3** para persistência dos dados de forma local (sem necessidade de levantar containers de banco).
- **JSON Web Token (JWT)** e **Bcrypt** para autenticação e segurança.
- **WebSockets (ws)** nativo para o chat em tempo real.

### Arquitetura (Clean Architecture - Backend)
O backend foi construído visando separação de responsabilidades:
```text
src/
├── application/     # Casos de Uso (ex: Sorteio das Garagens, Lógica central)
├── infrastructure/  # Middlewares HTTP, Repositórios SQLite, e Rotas
└── websocket/       # Handler isolado do servidor do Chat
```

---

## 📥 Como Instalar e Rodar Localmente

Certifique-se de que o **Node.js** está instalado em seu computador.

### 1. Clonar o repositório
```bash
git clone https://github.com/lucasfoschini/projeto-condominio.git
cd projeto-condominio
```

### 2. Configurar e rodar o Backend
```bash
cd backend
npm install
node server.js
```
O servidor será iniciado na porta **3001**.
*(O banco de dados `database.db` será criado automaticamente através de um script de ingestão e as tabelas preparadas na primeira execução).*

### 3. Configurar e rodar o Frontend
Em uma **nova janela de terminal**, acesse a pasta do frontend:
```bash
cd frontend
npm install
npm run dev
```
O site será aberto na porta **5173**. Acesse no seu navegador: `http://localhost:5173`.

---

## 🔑 Acesso de Exemplo

Ao inicializar o backend pela primeira vez, um usuário administrador padrão é criado:

- **E-mail:** `admin@condominio.com`
- **Senha:** `admin123`

Sinta-se à vontade para entrar no sistema com ele, testar e cadastrar os demais moradores!

---

## 👨‍💻 Desenvolvedor

Desenvolvido como projeto de conclusão/estudo focado em modelagem de regras de negócio complexas (ex: Sorteios de Garagem com variáveis randômicas condicionais e conectividade via sockets).
