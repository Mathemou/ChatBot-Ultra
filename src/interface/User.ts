// Interface para usuários do sistema (cadastrados no BD)

export interface User {
    id: number; // ID do usuário
    nome: string; // Nome do usuário
    email: string; // E-mail do usuário
    telefone: string; // Telefone do usuário
}
