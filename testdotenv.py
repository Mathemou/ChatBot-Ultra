from dotenv import load_dotenv
import os

# Carregar o .env
load_dotenv()

# Debug: Printar as variáveis carregadas
print("BD_HOST:", os.getenv("BD_HOST"))
print("BD_NAME:", os.getenv("BD_NAME"))
print("BD_USER:", os.getenv("BD_USER"))
print("BD_PASSWORD:", os.getenv("BD_PASSWORD"))
