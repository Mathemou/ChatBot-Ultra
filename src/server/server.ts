// Importação de bibliotecas e módulos necessários
import express from 'express';
import bodyParser from 'body-parser';
import path from 'path';
import fs from 'fs';
import chatBot from '../robots/chatBot'; // Importa o módulo central do chatbot
import { time } from 'console';

const app = express(); // Criação do aplicativo Express
const PORT = process.env.PORT || 3333; // Define a porta do servidor

// Configuração para processar requisições JSON
app.use(bodyParser.json());

// Verifica e cria o diretório 'uploads' se não existir
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
    fs.mkdirSync(path.join(__dirname, 'uploads'));
}

/**
 * Endpoint principal para receber mensagens do Webhook.
 * Este endpoint processa mensagens recebidas do WhatsApp API e delega ao chatbot.
 */
app.post('/hook', async (req: any, res: any) => {
    try {
        // Extrai dados da requisição enviada pelo Webhook
        const { value } = req?.body?.entry[0]?.changes[0];

        if (value?.messages) {
            console.log('Mensagem recebida:', value.messages[0]);
            const { id, from: destination, text, image, interactive, location, timestamp, type } = value.messages[0];
            const message = text?.body || ''; // Texto da mensagem, caso exista

            // Delega o processamento ao chatbot para gerenciar mensagens e interações
            await chatBot(
                destination, // Número do destinatário
                value.contacts[0]?.profile?.name || 'Usuário', // Nome do usuário, se disponível
                message, // Mensagem de texto
                id, // ID único da mensagem
                image, // Dados de imagem, se fornecidos
                interactive, // Dados de interações, se fornecidos
                location, // Dados de localização, se fornecidos
                timestamp, // Timestamp da mensagem
                type // Tipo da mensagem (texto, imagem, interação, localização)
            );
        }

        // Responde ao Webhook para confirmar recebimento
        res.status(200).end();
    } catch (error) {
        console.error('Erro no processamento do Webhook:', error);
        res.status(500).end();
    }
});

/**
 * Endpoint de verificação para configuração inicial do Webhook.
 * Responde com o "hub.challenge" enviado pela Meta para validar o Webhook.
 */
app.get('/hook', (req, res) => {
    res.send(req.query['hub.challenge']).status(200).end(); // Confirmação obrigatória
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
