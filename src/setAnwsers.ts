import { Pool } from 'pg';
import { dbConfig } from './dbConfig'; // Importa o dbConfig do arquivo correspondente
import { get } from 'http';

// Cria o pool de conexão usando as configurações do dbConfig
const pool = new Pool(dbConfig);

async function setAnwsers(id_user: number, id_question: number, answer_text: string): Promise<void> {
    const client = await pool.connect();
    try {
        const query = `
            INSERT INTO Respostas (id_usuario, id_pergunta, resposta)
            VALUES ($1, $2, $3)
        `;
        const values = [id_user, id_question, answer_text];
        await client.query(query, values);
    } catch (err) {
        console.error('Error inserting answer into database', err);
    } finally {
        client.release();
    }
}

export { setAnwsers };