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
 * Converte uma string para o formato de título, onde a primeira letra de cada palavra é maiúscula.
 * @param {string} str - A string a ser convertida.
 * @returns {string} A string formatada no estilo título.
 */

function toTitleCase(str:string) {
    return str.replace(
      /\w\S*/g,
      function(txt) {
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
      }
    );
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


/**
 * Converte um objeto de imagem recebido pela API do WhatsApp para uma string base64.
 * @param image Objeto de imagem contendo o ID da mídia e o token de autenticação.
 * @returns Uma Promise que resolve com a string da imagem em base64.
 */
async function convertImageToBase64(image: any): Promise<string> {
  try {
    // Faz a requisição para obter a URL da mídia usando o ID da mídia
    console.log(`requisitando imagem ${image.id}`);
    const mediaId = image.id;
    const token = `${process.env.WA_TOKEN}`; // Certifique-se de que a variável de ambiente está configurada

    // Obter URL da mídia
    const mediaResponse = await axios.get(`https://graph.facebook.com/v14.0/${mediaId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const imageUrl = mediaResponse.data.url;
    const mimeType = mediaResponse.data.mime_type;
    console.log(`>>>>>>>URL da imagem: ${imageUrl}`);
    console.log(`Tipo MIME da imagem: ${mimeType}`);
    
    // Faz a requisição da imagem usando a URL obtida
     const response = await axios.get(imageUrl, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      responseType: 'arraybuffer' // Garante que a resposta será um buffer binário
    });

    // Converte o buffer para base64
    const base64Image = Buffer.from(response.data).toString('base64');

    // Retorna a string base64 com o prefixo do tipo MIME
    return `data:${mimeType};base64,${base64Image}`;
  } catch (error) {
    console.error('Erro ao converter imagem para base64:', error);
    throw new Error('Falha ao converter imagem para base64');
  } 
}



/**
 * Salva respostas em um arquivo local.
 * @param {string} fileName - Nome do arquivo.
 * @param {Array} respostas - Array de respostas para salvar.
 */
function salvarRespostas(fileName: string, respostas: string[]) {
    const filePath = `/Users/joaovinicius/Downloads/whatsapp-bot-master/src/uploads/${fileName}.txt`;
    fs.writeFileSync(filePath, respostas.join('\n'), 'utf8');
    console.log(`Respostas salvas em ${filePath}`);
}
/**
 * Salva respostas no arquivo JSON centralizado.
 * @param {string} fileName - Nome do arquivo.
 * @param {string} userId - Identificador único do usuário (ex.: número de telefone).
 * @param {string} enquete - Nome da enquete.
 * @param {Array} respostas - Array de objetos contendo pergunta e resposta.
 */
function salvarRespostasJsonCentralizado(fileName: string, userId: string, enquete: string, respostas: Array<{ pergunta: string; resposta: string }>) {
    const filePath = `/Users/joaovinicius/Downloads/whatsapp-bot-master/src/uploads/${fileName}.json`;

    // Carrega o arquivo existente ou cria um novo objeto vazio
    let data: any = {};
    if (fs.existsSync(filePath)) {
        const rawData = fs.readFileSync(filePath, 'utf8');
        data = JSON.parse(rawData);
    } else {
        data.respostas = {};
    }

    // Atualiza as respostas do usuário
    data.respostas[userId] = {
        enquete,
        respostas
    };

    // Salva o arquivo atualizado
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Respostas salvas para o usuário ${userId} no arquivo: ${filePath}`);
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



export { sendMessage, salvarRespostasJsonCentralizado,sendImage, sendAudio, toTitleCase,sendInteractiveButtons,sendListMessage, convertImageToBase64}
