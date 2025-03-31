import { removeEmojis } from "@nlpjs/emoji";
import { Normalizer } from "@nlpjs/core";
import axios from "axios";
import { dockStart } from "@nlpjs/basic";
import corpusPt from "./corpus-pt.json";
const normalizer = new Normalizer();

/**
 * Treina o modelo NLP usando o corpus em português.
 */
async function train(nlp: any) {
  const dock = await dockStart({ use: ["Basic", "LangPt"] });
  nlp = dock.get("nlp");
  await nlp.addCorpus(corpusPt);
  nlp.addLanguage("pt");
  await nlp.train();
  return nlp;
}

/**
 * Processa a mensagem de entrada usando o NLP.
 */
async function compute(nlp: any, msg: string) {
  msg = normalizer.normalize(msg);
  const reply = await nlp.process(removeEmojis(msg));
  return reply;
}

export { train, compute };
