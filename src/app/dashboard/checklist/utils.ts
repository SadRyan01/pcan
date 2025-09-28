// utils.ts
import { ItemData, Categoria } from './types';

export const gerarRelatorioTexto = (
  categorias: Categoria[],
  dadosItens: Record<string, Record<number, ItemData>>
): string => {
  let relatorio = `RELATÓRIO DE CHECKLIST OPERACIONAL\n`;
  relatorio += `Data: ${new Date().toLocaleDateString('pt-BR')}\n`;
  relatorio += `Hora: ${new Date().toLocaleTimeString('pt-BR')}\n\n`;

  categorias.forEach(cat => {
    relatorio += `=== ${cat.nome.toUpperCase()} ===\n\n`;
    
    let itensOk = 0;
    let itensDefeito = 0;
    let itensNa = 0;

    cat.itens.forEach((item, index) => {
      const dados = dadosItens[cat.id]?.[index];
      const status = dados?.status || 'Não verificado';
      
      relatorio += `${index + 1}. ${item}: `;
      
      switch (status) {
        case 'ok':
          relatorio += '✅ EM BOAS CONDIÇÕES\n';
          itensOk++;
          break;
        case 'defeito':
          relatorio += '❌ COM DEFEITO\n';
          itensDefeito++;
          break;
        case 'na':
          relatorio += '🚫 NÃO SE APLICA\n';
          itensNa++;
          break;
        default:
          relatorio += '⚠️ NÃO VERIFICADO\n';
      }

      if (dados?.comentario) {
        relatorio += `   Observação: ${dados.comentario}\n`;
      }
      
      if (dados?.imagem) {
        relatorio += `   📷 Imagem anexada\n`;
      }
      
      relatorio += '\n';
    });

    relatorio += `RESUMO ${cat.nome}:\n`;
    relatorio += `- Itens em boas condições: ${itensOk}\n`;
    relatorio += `- Itens com defeito: ${itensDefeito}\n`;
    relatorio += `- Itens não aplicáveis: ${itensNa}\n\n`;
  });

  return relatorio;
};

export const handleImageUpload = (
  file: File,
  callback: (imageData: string) => void
): void => {
  const reader = new FileReader();
  reader.onloadend = () => {
    if (reader.result && typeof reader.result === 'string') {
      callback(reader.result);
    }
  };
  reader.readAsDataURL(file);
};

export const enviarParaAdministrador = (relatorio: string): void => {
  const assunto = `Checklist Operacional - ${new Date().toLocaleDateString('pt-BR')}`;
  const corpo = encodeURIComponent(relatorio);
  
  const mailtoLink = `mailto:admin@exemplo.com?subject=${encodeURIComponent(assunto)}&body=${corpo}`;
  window.open(mailtoLink);
};

export const validarDadosAntesDeSalvar = (
  categorias: Categoria[],
  dadosItens: Record<string, Record<number, ItemData>>
): { valido: boolean; erro?: string } => {
  try {
    // Verificar se dadosItens não é nulo ou undefined
    if (!dadosItens || typeof dadosItens !== 'object') {
      return { valido: false, erro: 'Dados inválidos para salvar' };
    }

    // Verificar se há pelo menos um item preenchido
    let temItemPreenchido = false;
    
    for (const categoria of categorias) {
      const dadosCategoria = dadosItens[categoria.id];
      if (dadosCategoria) {
        for (let i = 0; i < categoria.itens.length; i++) {
          const dadosItem = dadosCategoria[i];
          if (dadosItem?.status) {
            temItemPreenchido = true;
            break;
          }
        }
      }
      if (temItemPreenchido) break;
    }

    if (!temItemPreenchido) {
      return { valido: false, erro: 'Preencha pelo menos um item antes de salvar' };
    }

    return { valido: true };
  } catch (error: unknown) {
    console.error('Erro na validação:', error);
    return { valido: false, erro: 'Erro ao validar dados' };
  }
};

export const salvarNoLocalStorage = (
  dadosItens: Record<string, Record<number, ItemData>>,
  categorias: Categoria[]
): { sucesso: boolean; erro?: string } => {
  try {
    const validacao = validarDadosAntesDeSalvar(categorias, dadosItens);
    
    if (!validacao.valido) {
      return { sucesso: false, erro: validacao.erro };
    }

    localStorage.setItem('checklistData', JSON.stringify(dadosItens));
    return { sucesso: true };
  } catch (error: unknown) {
    console.error('Erro ao salvar no localStorage:', error);
    return { sucesso: false, erro: 'Erro ao salvar dados no navegador' };
  }
};

