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
 * Envia uma imagem para o destinatário no WhatsApp.
 * @async
 * @param {string} number - O número de telefone do destinatário.
 * @param {string} link - O link para a imagem.
 * @param {string} caption - A legenda da imagem.
 * @param {string} wmaid - O ID da mensagem original.
 */

const sendImage = async (number:string, link:string, caption:string, wmaid:string) => {
    axios.post(`https://graph.facebook.com/v14.0/${process.env.WAID}/messages`, {
        messaging_product: 'whatsapp',
        context: {
            message_id: wmaid
        },
        to: number,
        type: "image",
        image: { 
            link: link,
            caption: caption 
        }
    }, axiosConfig)

    .then(function (response) {
        return true
    })
    .catch(function (error) {
        console.log(error);
    });
}
export {sendImage}
