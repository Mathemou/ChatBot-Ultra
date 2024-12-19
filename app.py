# app.py
import os
from flask import Flask, request, jsonify
from dotenv import load_dotenv
from models import SessionLocal, User, Message
from datetime import datetime
import requests

load_dotenv()

app = Flask(__name__)

WHATSAPP_API_URL = os.environ.get("WHATSAPP_API_URL")
WHATSAPP_TOKEN = os.environ.get("WHATSAPP_TOKEN")
VERIFY_TOKEN = os.environ.get("VERIFY_TOKEN")

def send_message(to, text):
    headers = {
        "Authorization": f"Bearer {WHATSAPP_TOKEN}",
        "Content-Type": "application/json"
    }
    data = {
      "messaging_product": "whatsapp",
      "to": to,
      "text": {"body": text}
    }
    response = requests.post(WHATSAPP_API_URL, headers=headers, json=data)
    return response.json()

@app.route("/webhook", methods=["GET"])
def verify_webhook():
    # Verificação de webhook do WhatsApp
    mode = request.args.get('hub.mode')
    token = request.args.get('hub.verify_token')
    challenge = request.args.get('hub.challenge')

    if mode and token:
        if mode == 'subscribe' and token == VERIFY_TOKEN:
            return challenge, 200
    return 'Erro de verificação', 403

@app.route("/webhook", methods=["POST"])
def receive_message():
    data = request.get_json()
    # Estrutura padrão da mensagem do WhatsApp Cloud API
    # {
    #   "entry": [{
    #       "changes": [{
    #           "value": {
    #               "messages": [{
    #                   "from": "<numero>",
    #                   "text": {"body":"mensagem recebida"}
    #               }],
    #               ...
    #           }]
    #       }]
    #   }]
    # }

    db = SessionLocal()

    # Extrair as mensagens recebidas
    try:
        changes = data["entry"][0]["changes"][0]["value"]
        messages = changes.get("messages", [])
        for msg in messages:
            sender = msg["from"]
            text = msg["text"]["body"]

            # Verificar se o usuário já existe
            user = db.query(User).filter_by(phone_number=sender).first()
            if not user:
                user = User(phone_number=sender)
                db.add(user)
                db.commit()
                db.refresh(user)

            # Salvar a mensagem no banco
            inbound_message = Message(
                user_id=user.id,
                text=text,
                direction="inbound"
            )
            db.add(inbound_message)
            db.commit()

            # Lógica de resposta
            # Aqui você pode implementar fluxo de conversação,
            # Por ex: se text == '1', manda uma mensagem, se text == '2', outra, etc.
            reply_text = f"Recebi sua mensagem: {text}"
            send_message(sender, reply_text)

            # Salvar a mensagem de saída (opcional)
            outbound_message = Message(
                user_id=user.id,
                text=reply_text,
                direction="outbound"
            )
            db.add(outbound_message)
            db.commit()

    except Exception as e:
        print(e)

    db.close()

    return "EVENT_RECEIVED", 200

if __name__ == "__main__":
    app.run(port=5000, debug=True)
