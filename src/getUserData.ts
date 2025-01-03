import { Pool } from 'pg';
import { dbConfig } from './dbConfig'; // Importa o dbConfig do arquivo correspondente
import { User } from './interface/User'; // Importa a interface User
import { get } from 'http';

// Cria o pool de conexão usando as configurações do dbConfig
const pool = new Pool(dbConfig);

export async function getUsers(): Promise<User[]> {
    try {
        const result = await pool.query('SELECT * FROM Usuarios;');

        // Converte os resultados para o tipo User[]
        const users: User[] = result.rows.map(row => ({
            id: row.id,
            nome: row.nome,
            email: row.email,
            telefone: row.telefone,
        }));
        console.log('Usuários encontrados:', users);

        return users;
    } catch (error) {
        console.error('Erro ao buscar usuários:', error);
        throw error;
    }
}

//getUsers();