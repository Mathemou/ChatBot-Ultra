import axios from 'axios'
import fs from 'fs';
const axiosConfig = {
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer EAAM5NV98bJ0BOyQ7ZAtAsxGcdAIx51YievhWZBBSo5GENtnKrgfUHUfJ1ZBLVS7G1zZCmUZBb655MRvZAaxAcMAkNeWEDTL3PrDvFPVBcCcwfoMJJRBh5qzdb8GAMx3zLDHvmuAlkmkeNsxtE5KTxGOSd3PX9hqM02gNjSPMxbxSQI1NhZBpQxk8BzufwZCdaT8ZCO3tB2EC9rd9yozBZAQZCHifHS6Ev7U`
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
                Authorization: `Bearer EAAM5NV98bJ0BOyQ7ZAtAsxGcdAIx51YievhWZBBSo5GENtnKrgfUHUfJ1ZBLVS7G1zZCmUZBb655MRvZAaxAcMAkNeWEDTL3PrDvFPVBcCcwfoMJJRBh5qzdb8GAMx3zLDHvmuAlkmkeNsxtE5KTxGOSd3PX9hqM02gNjSPMxbxSQI1NhZBpQxk8BzufwZCdaT8ZCO3tB2EC9rd9yozBZAQZCHifHS6Ev7U`,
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

const sendInteractiveButtons = (number:string, wmaid:string) => {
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
                text: 'O que deseja fazer?'
            },
            action: {
                buttons: [
                    {
                        type: 'reply',
                        reply: {
                            id: 'form1',
                            title: 'Cadastrar'
                        }
                    },
                    {
                        type: 'reply',
                        reply: {
                            id: 'form2',
                            title: 'Responder formulário'
                        }
                    },
                    {
                        type: 'reply',
                        reply: {
                            id: 'exit',
                            title: 'Sair'
                        }
                    }
                ]
            }
        }
    }, {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer EAAM5NV98bJ0BOyQ7ZAtAsxGcdAIx51YievhWZBBSo5GENtnKrgfUHUfJ1ZBLVS7G1zZCmUZBb655MRvZAaxAcMAkNeWEDTL3PrDvFPVBcCcwfoMJJRBh5qzdb8GAMx3zLDHvmuAlkmkeNsxtE5KTxGOSd3PX9hqM02gNjSPMxbxSQI1NhZBpQxk8BzufwZCdaT8ZCO3tB2EC9rd9yozBZAQZCHifHS6Ev7U`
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



export { sendMessage, salvarRespostasJsonCentralizado,sendImage, sendAudio, toTitleCase,sendInteractiveButtons,sendListMessage // Agora enviando list message
}
