export interface Question {
    id: number; // ID único da pergunta
    texto: string; // Texto da pergunta
    tipo_pergunta: 1 | 2 | 3 | 4; // Tipo da pergunta (1 = aberta, 2 = fechada, 3 = condicional, 4 = loop)
    enquete: number; // ID da enquete à qual a pergunta pertence
    ativa: boolean; // Indica se a pergunta está ativa
    pergunta_anterior?: number; // ID da pergunta anterior (apenas para perguntas condicionais)
    resposta_condicional?: string; // Resposta necessária para ativar uma pergunta condicional
    opcoes?: string[]; // Array com opções de resposta (apenas para perguntas fechadas)
}
