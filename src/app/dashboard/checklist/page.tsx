// app/checklists/page.tsx

'use client';

import { useState, useEffect } from 'react';
import styles from './checklist.module.css';
import html2pdf from 'html2pdf.js';
import { ItemData, Categoria, StatusType, ItemDataKey, ItemDataValue } from './types';
import { 
  gerarRelatorioTexto, 
  handleImageUpload, 
  enviarParaAdministrador, 
  salvarNoLocalStorage 
} from './utils';

const categorias: Categoria[] = [
  {
    id: 'viaturas',
    nome: 'Viaturas',
    descricao: 'Checklist de veículos e condições',
    emoji: '🚓',
    itens: ['Rádio', 'Sirene', 'Faróis', 'Extintor'],
  },
  {
    id: 'materiais',
    nome: 'Materiais de Serviço',
    descricao: 'Checklist de equipamentos e ferramentas',
    emoji: '🧰',
    itens: ['Lanterna', 'Colete', 'Cone de sinalização'],
  },
  {
    id: 'alojamento',
    nome: 'Alojamento',
    descricao: 'Checklist de dormitórios e instalações',
    emoji: '🛏️',
    itens: ['Colchão', 'Ar-condicionado', 'Banheiro limpo'],
  },
];

export default function ChecklistsPage() {
  const [categoriaAberta, setCategoriaAberta] = useState<string | null>(null);
  const [dadosItens, setDadosItens] = useState<Record<string, Record<number, ItemData>>>({});
  const [feedback, setFeedback] = useState<string>('');
  const [progresso, setProgresso] = useState<number>(0);

  // Carregar dados salvos do localStorage
  useEffect(() => {
    const dadosSalvos = localStorage.getItem('checklistData');
    if (dadosSalvos) {
      try {
        const dados = JSON.parse(dadosSalvos);
        setDadosItens(dados);
      } catch (error) {
        console.error('Erro ao carregar dados salvos:', error);
      }
    }
  }, []);

  // Calcular progresso
  useEffect(() => {
    const totalItens = categorias.reduce((acc, cat) => acc + cat.itens.length, 0);
    let itensPreenchidos = 0;

    categorias.forEach(cat => {
      cat.itens.forEach((_, index) => {
        if (dadosItens[cat.id]?.[index]?.status) {
          itensPreenchidos++;
        }
      });
    });

    setProgresso((itensPreenchidos / totalItens) * 100);
  }, [dadosItens]);

  const toggleCategoria = (id: string) => {
    setCategoriaAberta(prev => prev === id ? null : id);
  };

  const atualizarItem = (
    catId: string, 
    index: number, 
    campo: ItemDataKey, 
    valor: ItemDataValue
  ) => {
    setDadosItens(prev => ({
      ...prev,
      [catId]: {
        ...prev[catId],
        [index]: {
          ...prev[catId]?.[index],
          [campo]: valor,
        },
      },
    }));
  };

  const salvarItem = (catId: string, index: number) => {
    atualizarItem(catId, index, 'editando', false);
    
    const resultado = salvarNoLocalStorage(dadosItens, categorias);
    
    if (resultado.sucesso) {
      setFeedback('Item salvo com sucesso!');
    } else {
      setFeedback(resultado.erro || 'Erro ao salvar item');
    }
    
    setTimeout(() => setFeedback(''), 3000);
  };

  const editarItem = (catId: string, index: number) => {
    atualizarItem(catId, index, 'editando', true);
  };

  const handleImageUploadLocal = (catId: string, index: number, file: File) => {
    handleImageUpload(file, (imageData: string) => {
      atualizarItem(catId, index, 'imagem', imageData);
    });
  };

  const removerImagem = (catId: string, index: number) => {
    atualizarItem(catId, index, 'imagem', undefined);
  };

  const finalizarChecklist = () => {
    for (const cat of categorias) {
      if (cat.itens.some((_, idx) => !dadosItens[cat.id]?.[idx]?.status)) {
        setFeedback('Preencha todos os itens antes de finalizar.');
        return;
      }
    }

    const resultado = salvarNoLocalStorage(dadosItens, categorias);
    
    if (resultado.sucesso) {
      setFeedback('Checklist finalizado com sucesso!');
    } else {
      setFeedback(resultado.erro || 'Erro ao finalizar checklist');
    }
  };

  const gerarPDF = () => {
    const relatorioTexto = gerarRelatorioTexto(categorias, dadosItens);
    
    // Criar elemento temporário para o PDF
    const elemento = document.createElement('div');
    elemento.style.padding = '20px';
    elemento.style.fontFamily = 'Arial, sans-serif';
    elemento.style.lineHeight = '1.6';
    elemento.style.color = '#333';
    
    // Adicionar o texto do relatório
    const pre = document.createElement('pre');
    pre.style.whiteSpace = 'pre-wrap';
    pre.style.fontSize = '12px';
    pre.textContent = relatorioTexto;
    elemento.appendChild(pre);

    // Adicionar imagens se existirem
    let temImagens = false;
    categorias.forEach(cat => {
      cat.itens.forEach((item, index) => {
        const dados = dadosItens[cat.id]?.[index];
        if (dados?.imagem) {
          if (!temImagens) {
            const tituloImagens = document.createElement('h2');
            tituloImagens.textContent = 'IMAGENS ANEXADAS';
            tituloImagens.style.marginTop = '30px';
            tituloImagens.style.borderBottom = '2px solid #333';
            elemento.appendChild(tituloImagens);
            temImagens = true;
          }

          const containerImagem = document.createElement('div');
          containerImagem.style.marginBottom = '20px';
          containerImagem.style.pageBreakInside = 'avoid';

          const legendaImagem = document.createElement('p');
          legendaImagem.textContent = `${cat.nome} - ${item}`;
          legendaImagem.style.fontWeight = 'bold';
          legendaImagem.style.marginBottom = '10px';
          containerImagem.appendChild(legendaImagem);

          const img = document.createElement('img');
          img.src = dados.imagem;
          img.style.maxWidth = '100%';
          img.style.height = 'auto';
          img.style.border = '1px solid #ddd';
          img.style.borderRadius = '4px';
          containerImagem.appendChild(img);

          elemento.appendChild(containerImagem);
        }
      });
    });

    // Adicionar ao DOM temporariamente
    document.body.appendChild(elemento);

    // Configurações do PDF
    const opcoes = {
      margin: 1,
      filename: `checklist_${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    // Gerar PDF
    html2pdf().from(elemento).set(opcoes).save().then(() => {
      document.body.removeChild(elemento);
      setFeedback('PDF gerado com sucesso!');
      setTimeout(() => setFeedback(''), 3000);
    });
  };

  const enviarParaAdministradorLocal = () => {
    const relatorio = gerarRelatorioTexto(categorias, dadosItens);
    enviarParaAdministrador(relatorio);
    
    setFeedback('Email preparado para envio ao administrador!');
    setTimeout(() => setFeedback(''), 3000);
  };

  const isItemLocked = (catId: string, index: number): boolean => {
    const dados = dadosItens[catId]?.[index];
    return !!(dados?.status && !dados?.editando);
  };

  return (
    <div className={styles.pageWrapper}>
      <header className={styles.header}>
        <h1 className={styles.title}>Checklist Operacional</h1>
        <p className={styles.subtitle}>Clique em uma categoria para iniciar a verificação</p>
        
        {/* Barra de progresso */}
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill} 
            style={{ width: `${progresso}%` }}
          ></div>
        </div>
        <div className={styles.progressText}>
          Progresso: {Math.round(progresso)}% concluído
        </div>
      </header>

      <main className={styles.categoryGrid}>
        {categorias.map((cat) => (
          <div key={cat.id} className={styles.categoryCard}>
            <div 
              className={styles.categoryHeader}
              onClick={() => toggleCategoria(cat.id)}
            >
              <div className={styles.categoryHeaderContent}>
                <div className={styles.emoji}>{cat.emoji}</div>
                <div className={styles.categoryInfo}>
                  <h2>{cat.nome}</h2>
                  <p>{cat.descricao}</p>
                </div>
                <div className={`${styles.expandIcon} ${categoriaAberta === cat.id ? styles.expanded : ''}`}>
                  ▼
                </div>
              </div>
            </div>

            {categoriaAberta === cat.id && (
              <div className={styles.categoryContent}>
                {cat.itens.map((item, index) => {
                  const dados = dadosItens[cat.id]?.[index] || {};
                  const editando = dados.editando || false;
                  const locked = isItemLocked(cat.id, index);

                  return (
                    <div key={index} className={styles.itemCard}>
                      <div className={styles.itemHeader}>
                        <div className={styles.itemName}>{item}</div>
                        <div className={styles.itemActions}>
                          {editando ? (
                            <button
                              className={`${styles.actionButton} ${styles.saveButton}`}
                              onClick={() => salvarItem(cat.id, index)}
                            >
                              💾 Salvar
                            </button>
                          ) : (
                            <button
                              className={`${styles.actionButton} ${styles.editButton}`}
                              onClick={() => editarItem(cat.id, index)}
                            >
                              ✏️ Editar
                            </button>
                          )}
                        </div>
                      </div>

                      <div className={styles.statusButtons}>
                        <button
                          className={`${styles.statusButton} ${styles.ok} ${
                            dados.status === 'ok' ? styles.selectedOk : ''
                          }`}
                          onClick={() => atualizarItem(cat.id, index, 'status', 'ok')}
                        >
                          ✅ Em boas condições
                        </button>
                        <button
                          className={`${styles.statusButton} ${styles.defeito} ${
                            dados.status === 'defeito' ? styles.selectedDefeito : ''
                          }`}
                          onClick={() => atualizarItem(cat.id, index, 'status', 'defeito')}
                        >
                          ❌ Com defeito
                        </button>
                        <button
                          className={`${styles.statusButton} ${styles.na} ${
                            dados.status === 'na' ? styles.selectedNa : ''
                          }`}
                          onClick={() => atualizarItem(cat.id, index, 'status', 'na')}
                        >
                          🚫 Não se aplica
                        </button>
                      </div>

                      {locked && (
                        <div className={styles.lockedIndicator}>
                          🔒 Item salvo - clique em "Editar" para alterar
                        </div>
                      )}

                      <textarea
                        className={styles.textarea}
                        placeholder="Comentário ou observação sobre este item"
                        value={dados.comentario || ''}
                        onChange={(e) => atualizarItem(cat.id, index, 'comentario', e.target.value)}
                      />

                      <label className={styles.fileInputLabel}>
                        📷 Anexar imagem
                        <input
                          type="file"
                          className={styles.fileInput}
                          accept="image/*"
                          onChange={(e) => e.target.files?.[0] && handleImageUploadLocal(cat.id, index, e.target.files[0])}
                        />
                      </label>

                      {dados.imagem && (
                        <div className={styles.previewContainer}>
                          <img src={dados.imagem} className={styles.preview} alt="Preview" />
                          <button
                            className={styles.removeImageButton}
                            onClick={() => removerImagem(cat.id, index)}
                          >
                            ×
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </main>

      {feedback && (
        <div className={`${styles.feedback} ${feedback.includes('sucesso') ? styles.feedbackSuccess : styles.feedbackError}`}>
          {feedback}
        </div>
      )}

      <div className={styles.actionButtons}>
        <button className={styles.submitButton} onClick={finalizarChecklist}>
          🏁 Finalizar Checklist
        </button>

        <button className={styles.pdfButton} onClick={gerarPDF}>
          📄 Gerar PDF
        </button>

        <button className={styles.pdfButton} onClick={enviarParaAdministradorLocal}>
          📧 Enviar para Administrador
        </button>
      </div>
    </div>
  );
}

