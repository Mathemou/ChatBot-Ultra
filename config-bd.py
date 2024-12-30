import psycopg2
from dotenv import load_dotenv
import os

# Carregar as variáveis do arquivo .env
load_dotenv()

print("BD_HOST:", os.getenv("BD_HOST"))
print("BD_NAME:", os.getenv("BD_NAME"))
print("BD_USER:", os.getenv("BD_USER"))
print("BD_PASSWORD:", os.getenv("BD_PASSWORD"))

# Conexão com o banco de dados
try:
    connection = psycopg2.connect(
        host=os.getenv("BD_HOST"),
        database=os.getenv("BD_NAME"),
        user=os.getenv("BD_USER"),
        password=os.getenv("BD_PASSWORD")
    )
    cursor = connection.cursor()

    # Tabela Usuarios
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Usuarios (
        id SERIAL PRIMARY KEY,
        telefone VARCHAR(20) UNIQUE NOT NULL
    );
    ''')

    # Tabela Perguntas
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Perguntas (
        id SERIAL PRIMARY KEY,
        texto VARCHAR(255) NOT NULL,
        tipo_resposta VARCHAR(50) NOT NULL,
        ordem INT NOT NULL
    );
    ''')

    # Tabela Respostas
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Respostas (
        id SERIAL PRIMARY KEY,
        id_pergunta INT NOT NULL,
        id_usuario INT NOT NULL,
        resposta TEXT,
        FOREIGN KEY (id_pergunta) REFERENCES Perguntas(id),
        FOREIGN KEY (id_usuario) REFERENCES Usuarios(id)
    );
    ''')

    # Confirma as mudanças
    connection.commit()
    print("Tabelas criadas com sucesso!")

except (Exception, psycopg2.Error) as error:
    print("Erro ao conectar ao PostgreSQL:", error)

finally:
    # Fecha a conexão
    if connection:
        cursor.close()
        connection.close()
        print("Conexão com o PostgreSQL encerrada.")
