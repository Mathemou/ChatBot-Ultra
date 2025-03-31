require('dotenv').config();
import axios from 'axios'
import fs from 'fs';
const axiosConfig = {
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.WA_TOKEN}`
    }
}
const sendAudio = async (number:string, link:string, wmaid:string) => {
    axios.post(`https://graph.facebook.com/v14.0/${process.env.WAID}/messages`, {
        messaging_product: 'whatsapp',
        context: {
            message_id: wmaid
        },
        to: number,
        type: "audio",
        audio: { 
            link: link, 
        }
    }, axiosConfig)

    .then(function (response) {
        return true
    })
    .catch(function (error) {
        console.log(error);
    });
}
export{sendAudio}