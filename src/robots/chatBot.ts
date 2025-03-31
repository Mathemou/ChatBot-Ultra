require('dotenv').config();
import axios from "axios";
import { removeEmojis } from "@nlpjs/emoji";
import { dockStart } from "@nlpjs/basic";
import { Normalizer } from "@nlpjs/core";
import corpusPt from "../utils/npl/corpus-pt.json";
import fs from "fs";
import path from "path";
import { getUsers } from '../db/getData/getUserData';
import { User } from '../interface/User';
import { getQuestions } from '../db/getData/getQuestions';
import { Question } from "../interface/Question";
import { getDistinctEnquetes } from '../db/getData/getQuestions';
import { getQuestionsByEnquete } from '../db/getData/getQuestions';
import { get } from "http";
import { send } from "process";
import { log } from "console";
import { setAnswers } from "../db/getData/setAnwsers";
import { setForm } from "../db/getData/setAnwsers";
import { convertImageToBase64 } from "../utils/functions";
import { sendMessage } from "../whatsapp/messageSend/sendTextMessage";
import { sendInteractiveButtons } from "../whatsapp/messageSend/sendInteractiveButtons";

const normalizer = new Normalizer(); // Instância do normalizador de texto
let manager: any; // Gerenciador NLP treinado
const users: User[] = []; // Armazena os usuários cadastrados
//const questions: Question[] = []; // Armazena as perguntas da enquete atual
let questionsEnquete : { [key: string]: Question[] } = {}; // Armazena as perguntas de cada enquete
const enquetes: string[] = []; // Armazena os IDs das enquetes disponíveis
let inLoopQuestion: { [key: string]: boolean } = {}; // Se a pergunta atual está em loop para cada usuário
let respostasLoop: { [key: string]: string } = {}; // Respostas do usuário em loop, atreladas ao número do usuário
let needLocation: { [key: string]: boolean } = {}; // Se o usuário precisa compartilhar a localização
let client: { [key: string]: User | undefined } = {};
let enteringClientEmail: { [key: string]: boolean } = {};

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
async function iniciarEnquete(number: string, wamId: string, enqueteId: string) {
  enqueteProgresso[number] = { index: 0, respostas: [] };
  if (!questionsEnquete[number]) {
    questionsEnquete[number] = []; // Inicializa como array vazio se ainda não existir
  }
  questionsEnquete[number].push(...await getQuestionsByEnquete(enqueteId));
  const primeiraPergunta = questionsEnquete[number][0].texto;
  sendMessage(number, primeiraPergunta, wamId);
}

/**
 * Processa uma resposta de enquete.
 * @param {string} number - Número do usuário.
 * @param {string} message - Resposta do usuário.
 * @param {string} wamid - ID da mensagem original.
 */
function processarRespostaEnquete(number: string, message: string, wamid: string, interactive?: any) {
  const progresso = enqueteProgresso[number]; // Progresso da enquete do usuário
  const perguntaAtual = questionsEnquete[number][progresso.index].texto; // Pergunta atual
  if(!inLoopQuestion[number]){ // Se a pergunta atual não está em loop para o usuário
    if(message !== "Pergunta pulada (não foi ativada pela condição)"){
      if(!interactive){
        progresso.respostas.push({ pergunta: perguntaAtual, resposta: message });
      } else if (interactive) {
        progresso.respostas.push({ pergunta: perguntaAtual, resposta: interactive.button_reply.title });
      }
    }
    
    if (progresso.index < questionsEnquete[number].length - 1) {
        console.log(`Processando resposta para a pergunta "${perguntaAtual}"...`);
        progresso.index++;
        const proximaPergunta = questionsEnquete[number][progresso.index];
        processarPergunta(number, wamid, proximaPergunta);
    } else {
        


      console.log("Requisitando localização para salvar as informações:", JSON.stringify(enqueteProgresso[number], null, 2));

      // Solicita a localização do usuário
      sendMessage(number, "Por favor, compartilhe sua localização para continuar. Suas respostas só serão registradas com a sua localização.", wamid);
      
      needLocation[number] = true;





    }
  } else if (!interactive && inLoopQuestion[number]) { 
    // Pega a resposta do usuário e processa a pergunta novamente
    respostasLoop[number] += `${message}, `;
    sendInteractiveButtons(number, wamid, "Há mais alguma resposta?", { id: 'sim', title: 'Sim' }, { id: 'nao', title: 'Não' });
  } else if (interactive && inLoopQuestion[number]) { 
    if (interactive.button_reply.id === "sim") {
      sendMessage(number, "Repetindo a pergunta...", wamid);
      setTimeout(() => {
        sendMessage(number, perguntaAtual, wamid);
      }, 1000);
    } else if (interactive.button_reply.id === "nao") {
      inLoopQuestion[number] = false;
      respostasLoop[number] = respostasLoop[number].slice(0, -2);
      processarRespostaEnquete(number, respostasLoop[number], wamid);
    }
  }
  
}

/**
 * Processa uma pergunta com base no tipo de pergunta.
 * @param {string} number - Número do usuário.
 * @param {string} wamid - ID da mensagem original.
 * @param {Question} question - Objeto de pergunta.
 */
function processarPergunta(number: string, wamid: string, question: Question) {
  switch (question.tipo_pergunta) {
    case 1:
      // Tipo 1: Pergunta aberta
      sendMessage(number, question.texto, wamid);
      break;
    case 2:
      // Tipo 2: Pergunta fechada
      if (!question.opcoes) {
        console.error(`Pergunta fechada sem opções: ${question.id}`);
        sendMessage(number, "Ocorreu um erro ao processar a pergunta. Tente novamente mais tarde.", wamid);
        return;
      }
      const buttons = question.opcoes.map((opcao, index) => ({
        id: `${question.id}_${index}`,
        title: opcao
      }));
      sendInteractiveButtons(number, wamid, question.texto, ...buttons);
      break;
    case 3:
      // Tipo 3: Pergunta condicional
      const perguntaAnterior = questionsEnquete[number].find(q => q.id === question.pergunta_anterior); // A pergunta que, quando respondida com a resposta_condicional, ativa esta pergunta
      const respostaCondicional = question.resposta_condicional; // Resposta necessária para ativar esta pergunta
      console.log(`Pergunta anterior: ${perguntaAnterior?.texto}, resposta condicional: ${respostaCondicional}`);
      //console.log(`Enquete progresso: ${JSON.stringify(enqueteProgresso[number])}`);
      const respostaAnterior = enqueteProgresso[number].respostas.find(r => r.pergunta === perguntaAnterior!!.texto && r.resposta === respostaCondicional);
      console.log(`Resposta anterior: ${respostaAnterior}`);
      if (respostaAnterior) { // Se a resposta condicional foi dada na pergunta anterior
        sendMessage(number, question.texto, wamid);
      } else {
        console.log("Pergunta condicional não ativada. Pulando para a próxima pergunta...");
        processarRespostaEnquete(number, "Pergunta pulada (não foi ativada pela condição)", wamid);
      }
      break;
    case 4:
      // Tipo 4: Pergunta em loop
      respostasLoop[number] = "";
      inLoopQuestion[number] = true;
      sendMessage(number, `${question.texto}`, wamid);
      break;
    default:
      console.error(`Tipo de pergunta desconhecido: ${question.tipo_pergunta}`);
      sendMessage(number, "Ocorreu um erro ao processar a pergunta. Tente novamente mais tarde.", wamid);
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
 * Reseta o progresso da enquete e outras variáveis relacionadas ao usuário.
 * @param {string} number - Número do usuário.
 */
function resetarProgressoUsuario(number: string) {
  delete enqueteProgresso[number];
  delete questionsEnquete[number];
  inLoopQuestion[number] = false;
  respostasLoop[number] = "";
  needLocation[number] = false;
  client[number] = undefined;
  enteringClientEmail[number] = false;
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
const chatBot = async (number: string, name: string, input: string, wamid: string, image?: any, interactive?: any, location?: any, timestamp? : any, type? : any) => {
  

  try {
    await garantirTreinamentoEUsuarios();
    console.log(`nome: ${name}, input: ${input}, wamid: ${wamid}, image: ${image}, interactive: ${interactive}, location: ${location}, timestamp: ${timestamp}, type: ${type}`);
    
    if(input === "###45"){ // Se foi inserido o código de resetar o chatbot
      return resetarProgressoEnquete(number, wamid);
    }

    if (type === "location" && needLocation[number]) { // Se o usuário compartilhou a localização e precisa ser processada para continuar a coleta
      return await processarLocalizacao(number, location, timestamp, wamid);
    }
    
    if(enteringClientEmail[number]){
      return await processarEntradaEmail(number, input, wamid);
    }

    if (enqueteProgresso[number]&&!needLocation[number]) { // Se o usuário já está respondendo a enquete
      return await processarResposta(number, input, wamid, type, image, interactive);
    } 

    const answer = await compute(manager, input);
    console.log("Intenção detectada:", answer.intent);
    if (answer.intent === "usuario.duvida") { // O usuário tem alguma dúvida sobre o funcionamento do sistema
      sendMessage(number, `${answer.answer}`, wamid);
    } else if (answer.intent === "saudacoes.ola") { // Se o usuário está dando saudações
              console.log("Intenção de saudação detectada.");
              const activeUser = users.find(user => user.telefone === "+" + number);
              if (!activeUser) {
                sendMessage(number, "Número de telefone não encontrado no sistema. Por favor, cadastre-se primeiro.", wamid);
                return;
              } else {
                sendMessage(number, "Olá bom dia! Por favor, me informe seu email cadastrado no sistema?", wamid);
                enteringClientEmail[number] = true;
              }
    } else if (interactive && interactive.type === "button_reply" && interactive.button_reply.id === "formulario") {
              // Se o usuário escolheu responder o formulário, agora ele deve escolher qual enquete deseja responder
              const buttons = enquetes.map((enquete, index) => ({
                id: enquetes[index],
                title: enquetes[index]
              }));
      sendInteractiveButtons(number, wamid, "Seleciona qual enquete deseja responder:", ...buttons);
    } else if (interactive && interactive.type === "button_reply" && enquetes.map(String).includes(interactive.button_reply.id)) {
      console.log(`Usuário escolheu a enquete "${interactive.button_reply.id}". Iniciando...`);
      iniciarEnquete(number, wamid, interactive.button_reply.id);
    } else { // Ele não conseguiu entender a intenção do usuário, logo pergunta algo
      sendMessage(number, `Desculpe, não entendi a mensagem: "${input}", sou treinado apenas para te auxiliar à preencher nosso formulário. Poderia reformular?`, wamid);
    }

    } catch (error) {
      console.error("Erro ao processar mensagem no chatbot:", error);
      sendMessage(number, "Ocorreu um erro ao processar sua mensagem. Tente novamente mais tarde.", wamid);
    }
};

// Garante que o modelo está treinado e que os usuários/enquetes estão carregados
const garantirTreinamentoEUsuarios = async () => {
  if (!manager) {
    manager = await train(manager);
  }
  if (users.length === 0) {
    users.push(...await getUsers());
    console.log('Usuários recuperados:', users);
  }
  if (enquetes.length === 0) {
    enquetes.push(...await getDistinctEnquetes());
  }
};

// Reseta o progresso da enquete para um usuário
const resetarProgressoEnquete = (number: string, wamid: string) => {
  resetarProgressoUsuario(number);
  sendMessage(number, "Chat da pesquisa foi encerrada. Por favor, inicie novamente.", wamid);
};

// Processa a localização compartilhada pelo usuário
const processarLocalizacao = async (number: string, location: any, timestamp: number, wamid: string) => {
  if(!location){
    return sendMessage(number, "Localização não recebida 😥. Por favor, compartilhe sua localização para continuar.", wamid);
  }

  const { latitude, longitude } = location;
  console.log(`Localização recebida: Latitude ${latitude}, Longitude ${longitude}`);

  const date = new Date(timestamp * 1000).toISOString().replace('T', ' ').split('.')[0];
  const idPesquisador = users.find(user => user.telefone === "+" + number)?.id;

  if (!idPesquisador || !client[number]) {
    return sendMessage(number, "Usuário não encontrado. Não foi possível criar o formulário.", wamid);
  }

  const formId = await setForm(idPesquisador, client[number]!!.id, date, `${latitude},${longitude}`);
  if (formId) {
    sendMessage(number, "📍Localização recebida e formulário criado com sucesso! ✅✅✅", wamid);
    await salvarRespostas(formId, number);
  } else {
    sendMessage(number, "Ocorreu um erro ao criar o formulário. Tente novamente.", wamid);
  }
};

// Salva respostas no formulário e reseta o progresso
const salvarRespostas = async (formId: number, number: string) => {
  for (const resposta of enqueteProgresso[number].respostas) {
    const pergunta = questionsEnquete[number].find(q => q.texto === resposta.pergunta);
    if (pergunta) {
      await setAnswers(formId, pergunta.id, resposta.resposta);
      console.log(`Resposta salva: ${resposta.resposta}, para a pergunta: ${pergunta.texto} no formulário ${formId}`);
    }
  }
  resetarProgressoUsuario(number);
};

const processarEntradaEmail = (number : string, input : string, wamid : string) =>{
  const email = input.trim();
          const cliente = users.find(user => user.email === email);
          if (cliente) {
            client[number] = cliente;
            sendMessage(number, `Olá, ${client[number]!!.nome} !. Podemos prosseguir com as perguntas agora 😁😁`, wamid);
            enteringClientEmail[number] = false;
            setTimeout(() => {
              sendInteractiveButtons(number, wamid, "O que deseja fazer?", { id: 'formulario', title: 'Escolher' });
            }, 1500);
          } else {
            sendMessage(number, "Email não encontrado no sistema. Por favor, tente novamente!", wamid);
          }
}

const processarResposta = async (number: string, input: string, wamid: string, type : string, image : any, interactive : any) => {
  console.log(`Usuário está em progresso de enquete. Na pergunta "${enqueteProgresso[number].index}"`);
      if(type === "image" && image){
        const imageBase64 = await convertImageToBase64(image);
        console.log(`Imagem recebida: ${imageBase64}`);
        sendMessage(number, "Imagem recebida com sucesso! 📷", wamid);
        processarRespostaEnquete(number, imageBase64, wamid, interactive);
      } else {
        processarRespostaEnquete(number, input, wamid, interactive);
      }
}

export default chatBot;
