require('dotenv').config();
import axios from 'axios'
import fs from 'fs';
const axiosConfig = {
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.WA_TOKEN}`
    }
}

/**
 * Envia uma mensagem interativa do tipo lista para o WhatsApp.
 * @async
 * @param {string} destination - O número de telefone do destinatário.
 * @param {object} options - As opções de conteúdo da mensagem interativa.
 */
async function sendListMessage(destination: string, options: any) {
    const data = {
        messaging_product: "whatsapp",
        to: destination,
        type: "interactive",
        interactive: {
            type: "list",
            header: {
                type: "text",
                text: options.header || "Opções disponíveis"
            },
            body: {
                text: options.body || "Escolha uma das opções abaixo:"
            },
            footer: {
                text: options.footer || "Toque para selecionar uma opção."
            },
            action: {
                button: "Ver opções",
                sections: options.sections || []
            }
        }
    };

    try {
        const response = await axios.post(`https://graph.facebook.com/v14.0/${process.env.WAID}/messages`, data, {
            headers: {
                Authorization: `Bearer ${process.env.WA_TOKEN}`,
                "Content-Type": "application/json"
            }
        });
        console.log("List message sent:", response.data);
    } catch (error) {
        console.error("Error sending list message:", console.error);
    }
}
export{sendListMessage}