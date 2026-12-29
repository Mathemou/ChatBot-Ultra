# ChatBot-Ultra

## English summary

A WhatsApp chatbot that runs surveys inside the chat and stores the answers in PostgreSQL. Built by two developers.

**What it does**

- Receives messages through a WhatsApp Cloud API webhook.
- Recognizes greetings and questions in Portuguese with a small NLP model (NLP.js).
- Identifies registered users by phone number and e-mail, and lets them choose a survey.
- Supports four question types: open, multiple choice with buttons, conditional (shown only after a given answer) and repeatable.
- Accepts photos, and asks for the user's location before saving the answers.

**Stack:** TypeScript, Node.js, Express, PostgreSQL, WhatsApp Cloud API, NLP.js, with Python scripts to create and populate the database.

**Run it**

1. Create a `.env` file with `WA_TOKEN`, `WAID`, `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` and `DB_PORT`. Never commit this file.
2. `npm install`, then `npm run dev`. The server listens on port 3333 by default.
3. Point the WhatsApp webhook to `/hook`.

---

## Notas em português

## Conectando ao banco de dados "chatbot" usando PostgreSQL pelo terminal psql

Para conectar ao banco de dados "chatbot" usando o terminal `psql`, siga os passos abaixo:

1. Abra o terminal.
2. Execute o comando abaixo, substituindo `username` pelo seu nome de usuário do PostgreSQL:

    ```sh
    psql -U username -d chatbot
    ```

3. Você será solicitado a inserir a senha do usuário. Digite a senha e pressione Enter.

Se a conexão for bem-sucedida, você verá o prompt do `psql` indicando que está conectado ao banco de dados "chatbot".

## Alterando a code page do terminal para Windows-1252

Para alterar a code page do terminal para Windows-1252, siga os passos abaixo:

1. Abra o terminal.
2. Execute o comando abaixo:

    ```sh
    chcp 1252
    ```

3. A code page do terminal será alterada para Windows-1252.
