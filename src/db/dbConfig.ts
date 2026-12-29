import { config } from 'dotenv';

config(); // Carrega as variáveis do arquivo .env

export const dbConfig = {
    user: process.env.DB_USER || 'default_user', // Valor padrão, caso a variável não esteja definida
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'default_db',
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432', 10), // Converte a porta para número

    ssl: {
        rejectUnauthorized: false, // Desabilita a verificação do certificado SSL //necessario para permitir a conexao ao bd 
      },
};
