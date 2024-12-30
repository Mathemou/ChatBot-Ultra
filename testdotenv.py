from dotenv import load_dotenv
import os

# Carregar o .env
load_dotenv()

# Debug: Printar as variáveis carregadas
print("BD_HOST:", os.getenv("BD_HOST"))
print("BD_DATABASE:", os.getenv("BD_DATABASE"))
print("BD_USER:", os.getenv("BD_USER"))
print("BD_PASSWORD:", os.getenv("BD_PASSWORD"))
