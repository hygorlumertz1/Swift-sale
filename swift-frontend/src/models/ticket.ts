export interface Tickets {
  id: string;
  numero: string;
  cliente: Cliente;
  dataCriacao: Date;
  dataVencimento: Date;
  valor: number;
  status: 'aberto' | 'pago' | 'cancelado' | 'vencido';
  descricao?: string;
  itens: TicketItem[];
}

export interface TicketItem {
  id: string;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  valorTotal: number;
}

export interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  endereco?: string;
}