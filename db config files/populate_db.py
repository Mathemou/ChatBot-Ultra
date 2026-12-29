import psycopg2
from dotenv import load_dotenv
import os

load_dotenv()

# Conexão com o banco de dados
def connect_to_db():
    return psycopg2.connect(
        host=os.getenv("DB_HOST"),
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD")
    )

def populate_usuarios(cursor):
    usuarios = [
        # Dados fictícios. Para testar no WhatsApp, use o seu número e o seu e-mail.
        ('+5500900000001', 'tester1@example.com', 'Tester One'),
        ('+5500900000002', 'tester2@example.com', 'Tester Two'),
        ('+5500900000003', 'tester3@example.com', 'Tester Three')
    ]

    for telefone, email, nome in usuarios:
        cursor.execute(
            "INSERT INTO Usuarios (telefone, email, nome) VALUES (%s, %s, %s)",
            (telefone, email, nome)
        )

def populate_perguntas(cursor):
    perguntas = [
        # Enquete 1
        ('Qual é o seu nome?', 1, 1, True, None, None, None),
        ('Você gosta de tecnologia?', 2, 1, True, None, None, ['Sim', 'Não']),
        ('Qual linguagem você prefere?', 3, 1, True, 2, 'Sim', None),
        ('Por que não gosta de tecnologia?', 3, 1, True, 2, 'Não', None),
        ('Qual o valor da próxima venda?', 4, 1, True, None, None, None),

        # Enquete 2
        ('Quantos anos você tem?', 1, 2, True, None, None, None),
        ('Você trabalha na área de TI?', 2, 2, True, None, None, ['Sim', 'Não']),
        ('Qual é sua especialidade?', 3, 2, True, 7, 'Sim', None),
        ('O que você faz fora do trabalho?', 1, 2, True, None, None, None),
        ('Quantas horas por dia você trabalha?', 4, 2, True, None, None, None),

        # Enquete 3
        ('Qual é a sua comida favorita?', 1, 3, True, None, None, None),
        ('Você gosta de esportes?', 2, 3, True, None, None, ['Sim', 'Não']),
        ('Qual esporte você pratica?', 3, 3, True, 12, 'Sim', None),
        ('Qual esporte você gostaria de praticar?', 3, 3, True, 12, 'Não', None),
        ('Quantas vezes por semana você faz exercícios?', 4, 3, True, None, None, None)
    ]

    for texto, tipo_pergunta, enquete, ativa, pergunta_anterior, resposta_condicional, opcoes in perguntas:
        cursor.execute(
            """
            INSERT INTO Perguntas (
                texto, tipo_pergunta, enquete, ativa, pergunta_anterior, resposta_condicional, opcoes
            ) VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (texto, tipo_pergunta, enquete, ativa, pergunta_anterior, resposta_condicional, opcoes)
        )

def main():
    connection = connect_to_db()
    cursor = connection.cursor()

    try:
        # Popula as tabelas
        populate_usuarios(cursor)
        populate_perguntas(cursor)
        
        # Confirma as alterações
        connection.commit()
        print("Tabelas populadas com sucesso!")

    except (Exception, psycopg2.Error) as error:
        print("Erro ao popular tabelas:", error)

    finally:
        cursor.close()
        connection.close()

if __name__ == "__main__":
    main()
