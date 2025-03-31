require('dotenv').config();
import axios from 'axios'
import fs from 'fs';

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






export { toTitleCase, convertImageToBase64}
