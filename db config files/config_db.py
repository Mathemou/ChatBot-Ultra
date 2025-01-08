import psycopg2
from dotenv import load_dotenv
import os

# Carregar as variáveis do arquivo .env
load_dotenv()

# Conexão com o banco de dados
try:
    connection = psycopg2.connect(
        host=os.getenv("DB_HOST"),
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD")
    )
    cursor = connection.cursor()

    # Tabela Usuarios
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Usuarios (
        id SERIAL PRIMARY KEY,
        telefone VARCHAR(20) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        nome VARCHAR(255) NOT NULL
    );
    ''')

    # Tabela Perguntas
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Perguntas (
        id SERIAL PRIMARY KEY,
        texto VARCHAR(255) NOT NULL,           -- Texto da pergunta
        tipo_pergunta SMALLINT NOT NULL,       -- Código do tipo da pergunta (1, 2, 3 ou 4)
        enquete INT NOT NULL,                  -- Identifica a qual enquete a pergunta pertence
        ativa BOOLEAN NOT NULL DEFAULT TRUE,   -- Indica se a pergunta está ativa (true = ativa, false = inativa)
        pergunta_anterior INT,                 -- Refere-se à pergunta anterior (tipo "fechada")
        resposta_condicional VARCHAR(255),     -- Resposta que ativa esta pergunta (quando for condicional)
        opcoes TEXT[],                         -- Array com opções de resposta (apenas para perguntas fechadas)
        FOREIGN KEY (pergunta_anterior) REFERENCES Perguntas(id),
        CONSTRAINT tipo_pergunta_check CHECK (tipo_pergunta BETWEEN 1 AND 4) -- Garantir valores válidos para o tipo de pergunta
    );
    ''')

    # Nova tabela Formulario
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Formulario (
        id SERIAL PRIMARY KEY,
        id_pesquisador INT NOT NULL,
        id_cliente INT NOT NULL,
        data DATE NOT NULL,                     -- Data em que as perguntas foram realizadas
        loc VARCHAR(255),                       -- Localização
        FOREIGN KEY (id_pesquisador) REFERENCES Usuarios(id),
        FOREIGN KEY (id_cliente) REFERENCES Usuarios(id)
    );
    ''')

    # Tabela Respostas atualizada
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Respostas (
        id SERIAL PRIMARY KEY,
        id_pergunta INT NOT NULL,
        id_form INT NOT NULL,                   -- Referência ao formulário
        resposta TEXT,
        FOREIGN KEY (id_pergunta) REFERENCES Perguntas(id),
        FOREIGN KEY (id_form) REFERENCES Formulario(id)
    );
    ''')

    # Confirma as mudanças
    connection.commit()
    print("Tabelas criadas/atualizadas com sucesso!")

except (Exception, psycopg2.Error) as error:
    print("Erro ao conectar ao PostgreSQL:", error)

finally:
    # Fecha a conexão
    if connection:
        cursor.close()
        connection.close()
        print("Conexão com o PostgreSQL encerrada.")