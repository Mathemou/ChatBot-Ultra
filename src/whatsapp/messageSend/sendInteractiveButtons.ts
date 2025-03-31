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
/**
 * Envia botões interativos para o WhatsApp. (só pode ter 20 caracters nos botoes!)
 * @param {string} number - O número de telefone do destinatário.
 * @param {string} wmaid - O ID da mensagem original.
 */

const sendInteractiveButtons = (number: string, wmaid: string, question: string, ...options: { id: string, title: string }[]) => {
    const buttons = options.map(option => ({
        type: 'reply',
        reply: {
            id: option.id,
            title: option.title
        }
    }));

    axios.post(`https://graph.facebook.com/v14.0/${process.env.WAID}/messages`, {
        messaging_product: 'whatsapp',
        context: {
            message_id: wmaid
        },
        to: number,
        type: 'interactive',
        interactive: {
            type: 'button',
            body: {
                text: question
            },
            action: {
                buttons: buttons
            }
        }
    }, {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.WA_TOKEN}`
        }
    }).catch(err => console.error('Error sending interactive buttons:', err));
};
export{sendInteractiveButtons}