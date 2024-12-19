# WhatsApp Chatbot com Python e Postgres

Este projeto demonstra um exemplo básico de um chatbot para WhatsApp utilizando:

- **Linguagem:** Python  
- **Framework:** Flask  
- **Banco de dados:** PostgreSQL  
- **ORM:** SQLAlchemy  
- **Integração WhatsApp:** WhatsApp Cloud API

## Descrição do Projeto

O objetivo é criar um sistema simples que receba mensagens enviadas pelo usuário via WhatsApp, salve essas mensagens em um banco de dados PostgreSQL e envie respostas de volta ao usuário. O fluxo pode ser adaptado tanto para respostas abertas (onde o usuário digita o que quiser) quanto para respostas fechadas (onde o usuário seleciona entre opções pré-definidas).

## Funcionalidades Principais

- **Receber mensagens do WhatsApp:** O WhatsApp enviará notificações a um webhook configurado.  
- **Processar e salvar as mensagens:** Ao receber uma mensagem, salvamos o usuário (caso não exista) e a mensagem no Postgres.  
- **Responder ao usuário:** Uma mensagem de confirmação ou lógica de conversação é enviada de volta ao usuário.  
- **Configuração flexível:** Possibilidade de personalizar a lógica de negócio, fluxo de conversa, opções, etc.

## Pré-requisitos

- **Python 3.7+**  
- **PostgreSQL 9.6+**  
- Uma conta configurada com o **WhatsApp Cloud API** da Meta.  
- **ngrok** (opcional) para testes locais, caso não tenha um domínio público.

## Configuração do Ambiente

1. **Clonar o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/seu-repo.git
   cd seu-repo
2. **Criar ambiente virtual e instalar dependências:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
3. **Configurar variáveis de ambiente:**
   Crie um arquivo .env na raiz do projeto com os seguintes valores (ajuste conforme necessário):
   ```env
   DATABASE_URL=postgresql://usuario:senha@localhost:5432/nome_do_banco
   WHATSAPP_API_URL=https://graph.facebook.com/v16.0/<seu-numero>/messages
   WHATSAPP_TOKEN=<seu_token_do_whatsapp_cloud_api>
   VERIFY_TOKEN=<token_para_verificar_webhook>
4. **Criar as tabelas do banco de dados::**
   ```bash
   python models.py

## Executando o Projeto

1. **Iniciar o servidor Flask:**
   ```bash
   python app.py
2. **Expor o servidor usando ngrok (opcional):**
   ```bash
   ngrok http 5000
3. **Configurar o Webhook no WhatsApp Cloud API:**
- No painel da Meta, vá até a configuração do WhatsApp Cloud API.
- Defina a URL do webhook (por exemplo, https://example.ngrok.io/webhook) e o mesmo VERIFY_TOKEN definido no .env.
- Valide o webhook no painel.
- Ao receber uma mensagem no número conectado à WhatsApp Cloud API, o WhatsApp chamará seu webhook. O código processará a mensagem, salvará no Postgres e enviará uma resposta.
