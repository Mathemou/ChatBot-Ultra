import { Pool } from 'pg';
import { dbConfig } from './dbConfig'; // Importa o dbConfig do arquivo correspondente
import { get } from 'http';

// Cria o pool de conexão usando as configurações do dbConfig
const pool = new Pool(dbConfig);

/**
 * Cria um novo formulário no banco de dados.
 * @param idPesquisador ID do pesquisador.
 * @param idCliente ID do cliente.
 * @param data Data em que o formulário foi criado.
 * @param loc Localização (latitude e longitude como string).
 * @returns O ID do formulário criado ou null em caso de erro.
 */
export async function setForm(
    idPesquisador: number,
    idCliente: number,
    data: string,
    loc: string
  ): Promise<number | null> {
    const query = `
      INSERT INTO Formulario (id_pesquisador, id_cliente, data, loc)
      VALUES ($1, $2, $3, $4)
      RETURNING id;
    `;
  
    try {
      const result = await pool.query(query, [idPesquisador, idCliente, data, loc]);
      return result.rows[0]?.id || null;
    } catch (error) {
      console.error('Erro ao criar o formulário:', error);
      return null;
    }
  }

/**
 * Adiciona uma resposta ao banco de dados, vinculada a um formulário.
 * @param idForm ID do formulário.
 * @param idQuestion ID da pergunta.
 * @param answerText Texto da resposta.
 */
export async function setAnswers(
    idForm: number,
    idQuestion: number,
    answerText: string
  ): Promise<void> {
    const client = await pool.connect();
    try {
      const query = `
        INSERT INTO Respostas (id_form, id_pergunta, resposta)
        VALUES ($1, $2, $3);
      `;
      const values = [idForm, idQuestion, answerText];
      await client.query(query, values);
    } catch (err) {
      console.error('Error inserting answer into database:', err);
    } finally {
      client.release();
    }
  }