import { Question } from './interface/Question';
import { Pool } from 'pg';
import { dbConfig } from './dbConfig'; // Importa o dbConfig do arquivo correspondente
import { get } from 'http';

// Cria o pool de conexão usando as configurações do dbConfig
const pool = new Pool(dbConfig);

export async function getQuestions(): Promise<Question[]> {
    const result = await pool.query('SELECT * FROM Perguntas;');
    console.log('Perguntas encontradas:', result.rows);
    return result.rows.map(row => ({
        id: row.id,
        texto: row.texto,
        tipo_pergunta: row.tipo_pergunta,
        enquete: row.enquete,
        ativa: row.ativa,
        pergunta_anterior: row.pergunta_anterior || undefined,
        resposta_condicional: row.resposta_condicional || undefined,
        opcoes: row.opcoes || undefined,
    }));

    
}

export async function getDistinctEnquetes(): Promise<string[]> {
    const result = await pool.query('SELECT DISTINCT enquete FROM Perguntas ORDER BY enquete;');
    console.log('Enquetes encontradas:', result.rows);
    return result.rows.map(row => row.enquete);
}

export async function getQuestionsByEnquete(enquete: string): Promise<Question[]> {
    const result = await pool.query('SELECT * FROM Perguntas WHERE enquete = $1 ORDER BY id;', [enquete]);
    console.log(`Perguntas encontradas para a enquete ${enquete}:`, result.rows);
    return result.rows.map(row => ({
        id: row.id,
        texto: row.texto,
        tipo_pergunta: row.tipo_pergunta,
        enquete: row.enquete,
        ativa: row.ativa,
        pergunta_anterior: row.pergunta_anterior || undefined,
        resposta_condicional: row.resposta_condicional || undefined,
        opcoes: row.opcoes || undefined,
    }));
}

// getQuestions();