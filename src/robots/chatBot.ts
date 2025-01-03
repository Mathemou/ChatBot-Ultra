require('dotenv').config();
import axios from "axios";
import { removeEmojis } from "@nlpjs/emoji";
import { dockStart } from "@nlpjs/basic";
import { Normalizer } from "@nlpjs/core";
import { sendMessage, sendImage, toTitleCase, sendInteractiveButtons, sendListMessage, salvarRespostasJsonCentralizado } from './functions';
import corpusPt from "./corpus-pt.json";
import enquete from "../survey.json";
import fs from "fs";
import path from "path";
import { getUsers } from '../getUserData';
import { User } from '../interface/User';
import { getQuestions } from '../getQuestions';
import { Question } from "../interface/Question";

const normalizer = new Normalizer();
let manager: any;



// Armazena o progresso das enquetes para cada usuário
let enqueteProgresso: { 
  [key: string]: { 
      index: number; 
      respostas: Array<{ pergunta: string; resposta: string }> 
  } 
} = {};

/**
 * Treina o modelo de NLP usando o corpus fornecido.
 * @async
 * @param {Object} nlp - Instância do gerenciador NLP a ser treinada.
 * @returns {Promise<Object>} O gerenciador NLP treinado.
 */
async function train(nlp: any) {
  const dock = await dockStart({ use: ["Basic", "LangPt"] });
  nlp = dock.get('nlp');
  await nlp.addCorpus(corpusPt);
  nlp.addLanguage("pt");
  await nlp.train();
  return nlp;
}

/**
 * Inicia uma enquete para um usuário.
 * @param {string} number - Número do usuário.
 * @param {string} wamid - ID da mensagem original.
 */
function iniciarEnquete(number: string, wamid: string) {
  enqueteProgresso[number] = { index: 0, respostas: [] };
  const primeiraPergunta = enquete.enquete1[0].pergunta;
  sendMessage(number, primeiraPergunta, wamid);
}

/**
 * Processa uma resposta de enquete.
 * @param {string} number - Número do usuário.
 * @param {string} message - Resposta do usuário.
 * @param {string} wamid - ID da mensagem original.
 */
function processarRespostaEnquete(number: string, message: string, wamid: string) {
  const progresso = enqueteProgresso[number];
  const perguntaAtual = enquete.enquete1[progresso.index].pergunta;

  progresso.respostas.push({ pergunta: perguntaAtual, resposta: message });

  if (progresso.index < enquete.enquete1.length - 1) {
      progresso.index++;
      const proximaPergunta = enquete.enquete1[progresso.index].pergunta;
      sendMessage(number, proximaPergunta, wamid);
  } else {
      salvarRespostasJsonCentralizado('respostas', number, "form1", progresso.respostas);
      delete enqueteProgresso[number];
      sendMessage(number, "Enquete finalizada! Obrigado por participar.", wamid);
  }
}

/**
 * Processa imagens recebidas e salva no servidor.
 * @param {string} number - Número do usuário.
 * @param {any} image - Objeto de imagem recebido.
 * @param {string} wamid - ID da mensagem original.
 */
async function processarImagem(number: string, image: any, wamid: string) {
  try {
    const mediaId = image.id;
    const token = `${process.env.WA_TOKEN}`; // Certifique-se de que a variável de ambiente está configurada

    // Obter URL da mídia
    const mediaResponse = await axios.get(`https://graph.facebook.com/v14.0/${mediaId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const imageUrl = mediaResponse.data.url;

    // Baixar a imagem
    const response = await axios({
      method: "get",
      url: imageUrl,
      responseType: "stream",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    // Salvar a imagem localmente
    const uploadsDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }
    const fileName = `${wamid}.jpg`;
    const filePath = path.join(uploadsDir, fileName);
    const writer = fs.createWriteStream(filePath);
    response.data.pipe(writer);

    writer.on("finish", () => {
      console.log("Imagem salva com sucesso em:", filePath);
      sendMessage(number, "Imagem recebida e salva com sucesso!", wamid);
    });

    writer.on("error", (err) => {
      console.error("Erro ao salvar a imagem:", err);
      sendMessage(number, "Ocorreu um erro ao processar sua imagem. Tente novamente.", wamid);
    });
  } catch (error) {
    console.error("Erro ao processar imagem:", error);
    sendMessage(number, "Não foi possível processar a imagem. Por favor, tente novamente.", wamid);
  }
}

/**
 * Processa uma mensagem do usuário e gera uma resposta com base no modelo NLP treinado.
 * @async
 * @param {Object} nlp - Instância do gerenciador NLP treinado.
 * @param {string} msg - Mensagem de entrada do usuário.
 * @returns {Promise<Object>} A resposta gerada pelo modelo NLP.
 */
async function compute(nlp: any, msg: string) {
  msg = normalizer.normalize(msg);
  const reply = await nlp.process(removeEmojis(msg));
  return reply;
}

/**
 * Gerencia a entrada do usuário e gera uma resposta do bot com base nos intents detectados.
 * @async
 * @param {string} number - Número de telefone do destinatário.
 * @param {string} name - Nome do destinatário.
 * @param {string} input - Mensagem enviada pelo usuário.
 * @param {string} wamid - ID único da mensagem no WhatsApp.
 * @param {any} image - Dados de imagem enviados pelo usuário.
 */
const chatBot = async (number: string, name: string, input: string, wamid: string, image?: any,interactive?:any) => {
  // Teste para recuperar dados do banco de dados---
  const users: User[] = await getUsers();
  console.log('Usuários recuperados:', users);
  const questions: Question[] = await getQuestions();
  console.log('Perguntas recuperadas:', questions);
  //--------------------------------
  if (!manager) {
    manager = await train(manager); // Garante que o modelo é treinado apenas uma vez
  }

  try {
    console.log(`nome: ${name}, input: ${input}, wamid: ${wamid}, image: ${image}, interactive: ${interactive}`);
    if (image) { // Se há uma imagem na mensagem recebida
      console.log(`Imagem recebida de ${number}, iniciando processamento...`);
      // Processa a imagem recebida
      await processarImagem(number, image, wamid);
    } else if (!interactive) { // Se não há imagem na mensagem recebida, e a mensagem não é interativa (veio de um botão)
      console.log(`Processando mensagem de texto de ${number}: "${input}"`);
      const answer = await compute(manager, input);
      console.log("Intenção detectada:", answer.intent);
      if (enqueteProgresso[number]) {// Se o usuário já está respondendo a enquete
        console.log(`Usuário está em progresso de enquete. Na pergunta "${number}"`);
        processarRespostaEnquete(number, input, wamid);
      } 
       else if (answer.intent == "usuario.duvida"){ // O usuário tem alguma dúvida sobre o funcionamento do sistema
        sendMessage(number, `${answer.answer}`, wamid);
        setTimeout(() => {sendInteractiveButtons(number, wamid);},1500)
       }
       else if (answer.intent === "usuario.iniciar.enquete") {//Se o usuário quer iniciar a enquete
        console.log("Usuário quer iniciar uma enquete. Enviando opções...");
        iniciarEnquete(number, wamid);
      }
       else if (answer.intent === "saudacoes.ola") {// Se o usuário está dando saudações
        console.log("Intenção de saudação detectada.");
        sendMessage(number, `${answer.answer}`, wamid);
        setTimeout(() => {sendInteractiveButtons(number, wamid);},1500)
      }
       else { // Ele não conseguiu entender a intenção do usuário, logo pergunta algo
          sendMessage(number, `Desculpe, não entendi a mensagem: "${input}", sou treinado apenas para te auxiliar à preencher nosso formulário. Poderia reformular?`, wamid);
      }
    } else if (interactive) { // Se a mensagem recebida é interativa (veio de um botão)
      console.log(`Mensagem interativa recebida de ${number}.`);
      if (interactive.list_reply.id === "cadastro") {
        sendMessage(number, "Você escolheu cadastrar. Por favor, envie sua foto.", wamid);
      } else if (interactive.list_reply.id === "formulario") {
        sendMessage(number, "Você escolheu responder o formulário. Iniciando enquete...", wamid);
        iniciarEnquete(number, wamid);
      } else if (interactive.list_reply.id === "sair") {
        sendMessage(number, "Você escolheu sair. Até mais!", wamid);
      }
    }
  } catch (error) {
    console.error("------------------------->Erro ao processar mensagem no chatbot:", error);
    sendMessage(number, "Ocorreu um erro ao processar sua mensagem. Tente novamente mais tarde.", wamid);
  }
};

export default chatBot;
