import psycopg2
from dotenv import load_dotenv
import os

load_dotenv(dotenv_path="C:/Users/mathe/Desktop/ChatBot Ultra/ChatBot-Ultra/.env")

# Função para criar o banco de dados
def create_database(db_name, user, password, host="localhost"):
    print("db_name:", db_name)
    print("user:", user)
    print("password:", password)
    print("host:", host)
    try:
        # Conexão com o PostgreSQL
        connection = psycopg2.connect(
            host=host,
            database="postgres",  # Conecta ao banco de dados padrão (Por padrão é o postgres)
            user=user,
            password=password
        )
        connection.autocommit = True
        cursor = connection.cursor()

        # Criação do banco de dados
        cursor.execute(f"CREATE DATABASE {db_name};")
        print(f"Banco de dados '{db_name}' criado com sucesso!")

    except (Exception, psycopg2.Error) as error:
        print("Erro ao criar o banco de dados:", error)

    finally:
        # Fecha a conexão
        if connection:
            cursor.close()
            connection.close()
            print("Conexão com o PostgreSQL encerrada.")

# Exemplo de uso
if __name__ == "__main__":
    create_database(
        db_name=os.getenv("BD_NAME"),
        user=os.getenv("BD_USER"),
        password=os.getenv("BD_PASSWORD"),
        host=os.getenv("BD_HOST")
    ) 
