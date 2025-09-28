// types.ts

export interface ItemData {
  status?: 'ok' | 'defeito' | 'na';
  comentario?: string;
  imagem?: string;
  editando?: boolean;
}

export interface Categoria {
  id: string;
  nome: string;
  descricao: string;
  emoji: string;
  itens: string[];
}

export type StatusType = 'ok' | 'defeito' | 'na';

export type ItemDataKey = keyof ItemData;

export type ItemDataValue = ItemData[keyof ItemData];

