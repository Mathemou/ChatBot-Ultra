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
 * Envia uma mensagem de texto para o WhatsApp.
 * @async
 * @param {string} number - O número de telefone do destinatário.
 * @param {string} message - O conteúdo da mensagem a ser enviada.
 * @param {string} [wmaid] - O ID da mensagem original, se houver.
 */

const sendMessage = async (number:string, message:string, wmaid?:string) => {
    if (wmaid) {
        axios.post(`https://graph.facebook.com/v14.0/${process.env.WAID}/messages`, {
            messaging_product: 'whatsapp',
            context: {
                message_id: wmaid
            },
            to: number,
            type: "text",
            text: {
                "preview_url":true,
                "body": message, 
            }
        }, axiosConfig)

        .then(function (response) {
            return true
        })
        .catch(function (error) {
            console.log(error);
        });
    } else {
        axios.post(`https://graph.facebook.com/v14.0/${process.env.WAID}/messages`, {
            messaging_product: 'whatsapp',
            to: number,
            type: "text",
            text: { 
                "body": message, 
            }
        }, axiosConfig)

        .then(function (response) {
            return true
        })
        .catch(function (error) {
            console.log(error);
        });
    }
}
export{sendMessage}