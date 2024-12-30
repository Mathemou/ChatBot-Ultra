import os
import psycopg2

try:
    connection = psycopg2.connect(
        host="localhost",
        database="ChatBot",
        user="postgres",
        password="123456"
    )
    print("Conexão bem-sucedida!")
except (Exception, psycopg2.Error) as error:
    print("Erro ao conectar ao PostgreSQL:", error)
