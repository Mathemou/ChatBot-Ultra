#!/bin/bash

# Exibe uma mensagem indicando que o script começou
echo "Iniciando a execução dos scripts para configuração do banco de dados..."

# Executa o script create_db.py
echo "Executando create_db.py..."
python3 "db config files/create_db.py"

# Verifica se o create_db.py foi executado com sucesso
if [ $? -eq 0 ]; then
    echo "create_db.py executado com sucesso!"
else
    echo "Erro ao executar create_db.py. Saindo."
    exit 1
fi

# Executa o script config_db.py
echo "Executando config_db.py..."
python3 "db config files/config_db.py"

# Verifica se o config_db.py foi executado com sucesso
if [ $? -eq 0 ]; then
    echo "config_db.py executado com sucesso!"
else
    echo "Erro ao executar config_db.py."
    exit 1
fi

# Executa o script populate_db.py
echo "Executando populate_db.py..."
python3 "db config files/populate_db.py"

# Verifica se o populate_db.py foi executado com sucesso
if [ $? -eq 0 ]; then
    echo "populate_db.py executado com sucesso!"
else
    echo "Erro ao executar populate_db.py."
    exit 1
fi

# Exibe uma mensagem indicando que todos os scripts foram executados com sucesso
echo "Todos os scripts de configuração do banco de dados foram executados com sucesso!"

