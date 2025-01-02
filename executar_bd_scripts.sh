#!/bin/bash

# Exibe uma mensagem indicando que o script começou
echo "Iniciando a execução dos scripts para configuração do banco de dados..."

# Executa o script create-bd.py
echo "Executando create-bd.py..."
python3 create-bd.py

# Verifica se o create-bd.py foi executado com sucesso
if [ $? -eq 0 ]; then
    echo "create-bd.py executado com sucesso!"
else
    echo "Erro ao executar create-bd.py. Saindo."
    exit 1
fi

# Executa o script config-bd.py
echo "Executando config-bd.py..."
python3 config-bd.py

# Verifica se o config-bd.py foi executado com sucesso
if [ $? -eq 0 ]; then
    echo "config-bd.py executado com sucesso!"
else
    echo "Erro ao executar config-bd.py."
    exit 1
fi

# Executa o script populate-bd.py
echo "Executando populate-bd.py..."
python3 populate-bd.py

# Verifica se o populate-bd.py foi executado com sucesso
if [ $? -eq 0 ]; then
    echo "populate-bd.py executado com sucesso!"
else
    echo "Erro ao executar populate-bd.py."
    exit 1
fi

# Exibe uma mensagem indicando que todos os scripts foram executados com sucesso
echo "Todos os scripts de configuração do banco de dados foram executados com sucesso!"

