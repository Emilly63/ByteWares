// js/atividades.js - VERSÃO CORRIGIDA COM BACKEND

class AtividadesService {
    constructor() {
        console.log('📚 Serviço de Atividades inicializado');
    }

    async loadAtividades() {
        try {
            console.log('🚀 Buscando atividades...');
            
            // Mostrar loading
            document.getElementById('atividades-list').innerHTML = `
                <div class="text-center" style="padding: 40px;">
                    <div class="loading" style="margin: 0 auto;"></div>
                    <p>Carregando atividades...</p>
                </div>
            `;

            // Verificar se API está online
            const apiOnline = await APIUtils.testConnection();
            let atividades = [];

            if (apiOnline && token) {
                // Buscar da API real
                console.log('🌐 Buscando atividades da API...');
                const data = await APIUtils.get('/atividades');
                if (data.success) {
                    atividades = data.data;
                    console.log(`✅ ${atividades.length} atividades carregadas da API`);
                }
            } else {
                // Usar dados mock
                console.log('🎭 Usando dados mock para atividades');
                atividades = await this.getMockAtividades();
            }
            
            this.renderAtividades(atividades);

        } catch (error) {
            console.error('💥 Erro ao carregar atividades:', error);
            // Fallback para dados mock
            const atividadesMock = await this.getMockAtividades();
            this.renderAtividades(atividadesMock);
        }
    }

    async getMockAtividades() {
        return [
            {
                id: 1,
                titulo: 'Trabalho de Programação Web',
                descricao: 'Desenvolver um site responsivo usando HTML, CSS e JavaScript. O tema é livre, mas deve conter pelo menos 3 páginas com navegação entre elas.',
                tipo: 'trabalho',
                data_entrega: '2024-12-15T23:59:00',
                id_professor: 1,
                valor_maximo: 10.00,
                professor_nome: 'Professor Silva',
                disciplina: 'Programação Web'
            },
            {
                id: 2,
                titulo: 'Prova de Banco de Dados',
                descricao: 'Prova teórica sobre modelagem ER, normalização e comandos SQL avançados.',
                tipo: 'prova',
                data_entrega: '2024-12-20T14:00:00',
                id_professor: 1,
                valor_maximo: 8.00,
                professor_nome: 'Professor Silva',
                disciplina: 'Banco de Dados'
            },
            {
                id: 3,
                titulo: 'Projeto de Sistema Acadêmico',
                descricao: 'Em grupo, desenvolver um sistema completo de gestão acadêmica com cadastro de alunos, professores e disciplinas.',
                tipo: 'projeto',
                data_entrega: '2024-12-25T23:59:00',
                id_professor: 1,
                valor_maximo: 15.00,
                professor_nome: 'Professor Silva',
                disciplina: 'Desenvolvimento de Sistemas'
            }
        ];
    }

    renderAtividades(atividades) {
        const list = document.getElementById('atividades-list');
        
        if (!atividades || atividades.length === 0) {
            this.renderEmptyAtividades();
            return;
        }

        const html = `
            <div class="card mb-4">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h4 style="margin: 0;"><i class="fas fa-tasks"></i> Atividades Pendentes</h4>
                        <p style="margin: 5px 0 0 0; color: var(--text-secondary);">
                            ${atividades.length} atividades encontradas
                        </p>
                    </div>
                    ${currentUser && currentUser.tipo === 'professor' ? `
                        <button onclick="showTab('criar-atividade')" class="btn btn-primary">
                            <i class="fas fa-plus"></i>
                            Nova Atividade
                        </button>
                    ` : ''}
                </div>
            </div>
            ${atividades.map(atividade => this.createAtividadeHTML(atividade)).join('')}
        `;

        list.innerHTML = html;
    }

    createAtividadeHTML(atividade) {
        const dataEntrega = new Date(atividade.data_entrega);
        const diasRestantes = Math.ceil((dataEntrega - new Date()) / (1000 * 60 * 60 * 24));
        
        let statusClasse = 'badge-primary';
        let statusTexto = `Entrega em ${diasRestantes} dias`;
        
        if (diasRestantes < 0) {
            statusClasse = 'badge-danger';
            statusTexto = 'Atrasada';
        } else if (diasRestantes === 0) {
            statusClasse = 'badge-warning';
            statusTexto = 'Entrega hoje';
        } else if (diasRestantes <= 3) {
            statusClasse = 'badge-warning';
            statusTexto = `Entrega em ${diasRestantes} dias`;
        }

        return `
            <div class="activity-item">
                <div class="activity-header">
                    <div class="activity-title-section">
                        <h4 class="activity-title">
                            <i class="fas fa-file-alt"></i>
                            ${atividade.titulo}
                        </h4>
                        <p class="activity-description">${atividade.descricao}</p>
                    </div>
                    <div class="activity-status-section">
                        <span class="badge ${statusClasse}">${statusTexto}</span>
                    </div>
                </div>
                
                <div class="activity-details">
                    <div class="activity-info">
                        <div class="info-item">
                            <i class="fas fa-user-graduate"></i>
                            <strong>Professor:</strong> ${atividade.professor_nome}
                        </div>
                        <div class="info-item">
                            <i class="fas fa-clock"></i>
                            <strong>Entrega:</strong> ${dataEntrega.toLocaleString('pt-BR')}
                        </div>
                        <div class="info-item">
                            <i class="fas fa-star"></i>
                            <strong>Valor:</strong> ${atividade.valor_maximo} pts
                        </div>
                    </div>
                    
                    <div class="activity-actions">
                        <button onclick="entregarTrabalho(${atividade.id})" class="btn btn-primary">
                            <i class="fas fa-paper-plane"></i>
                            Entregar Trabalho
                        </button>
                        
                        ${currentUser && currentUser.tipo === 'professor' ? `
                            <button onclick="editarAtividade(${atividade.id})" class="btn btn-secondary">
                                <i class="fas fa-edit"></i>
                                Editar
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    renderEmptyAtividades() {
        const emptyHTML = `
            <div class="text-center" style="color: var(--text-secondary); padding: 40px;">
                <i class="fas fa-calendar-plus" style="font-size: 48px; margin-bottom: 16px;"></i>
                <h3>Nenhuma atividade cadastrada</h3>
                <p>Quando professores criarem atividades, elas aparecerão aqui.</p>
                ${currentUser && currentUser.tipo === 'professor' ? `
                    <button onclick="showTab('criar-atividade')" class="btn btn-primary mt-3">
                        <i class="fas fa-plus"></i>
                        Criar Primeira Atividade
                    </button>
                ` : ''}
            </div>
        `;
        document.getElementById('atividades-list').innerHTML = emptyHTML;
    }

    async criarAtividade(titulo, descricao, data_entrega, valor_maximo, tipo = 'trabalho') {
        try {
            console.log('📝 Criando atividade:', { titulo, data_entrega, valor_maximo });

            // Validações básicas
            if (!titulo || !titulo.trim()) {
                alert('Digite um título para a atividade');
                return false;
            }

            if (!data_entrega) {
                alert('Selecione uma data de entrega');
                return false;
            }

            // Verificar se API está online
            const apiOnline = await APIUtils.testConnection();
            
            if (apiOnline && token && currentUser.tipo === 'professor') {
                // Criar na API real
                console.log('🌐 Enviando atividade para API...');
                const data = await APIUtils.post('/atividades', {
                    titulo: titulo.trim(),
                    descricao: descricao.trim(),
                    tipo: tipo,
                    data_entrega: data_entrega,
                    valor_maximo: parseFloat(valor_maximo),
                    instrucoes: '',
                    disciplina: 'Desenvolvimento de Sistemas'
                });

                if (data.success) {
                    this.finalizarCriacaoSucesso();
                    return true;
                } else {
                    alert(data.error || 'Erro ao criar atividade');
                    return false;
                }
            } else {
                // Modo desenvolvimento
                console.log('🎭 Criando atividade em modo desenvolvimento');
                alert(`Atividade criada com sucesso!\n\nTítulo: ${titulo}\nData: ${data_entrega}\nValor: ${valor_maximo} pts`);
                
                this.finalizarCriacaoSucesso();
                return true;
            }

        } catch (error) {
            console.error('Erro ao criar atividade:', error);
            alert('Erro ao criar atividade: ' + error.message);
            return false;
        }
    }

    finalizarCriacaoSucesso() {
        // Limpar formulário
        this.limparFormularioAtividade();
        
        // Voltar para atividades
        showTab('atividades');
        
        // Recarregar atividades
        setTimeout(() => this.loadAtividades(), 1000);
        
        alert('✅ Atividade criada com sucesso!');
    }

    limparFormularioAtividade() {
        document.getElementById('activity-titulo').value = '';
        document.getElementById('activity-descricao').value = '';
        document.getElementById('activity-data-entrega').value = '';
        document.getElementById('activity-valor').value = '10.00';
    }
}

// Instanciar o serviço
const atividadesService = new AtividadesService();

// =============================================
// FUNÇÕES GLOBAIS
// =============================================

window.loadAtividades = function() {
    atividadesService.loadAtividades();
}

window.criarAtividade = function() {
    const titulo = document.getElementById('activity-titulo').value;
    const descricao = document.getElementById('activity-descricao').value;
    const data_entrega = document.getElementById('activity-data-entrega').value;
    const valor_maximo = document.getElementById('activity-valor').value;
    const tipo = document.getElementById('activity-tipo').value;

    atividadesService.criarAtividade(titulo, descricao, data_entrega, valor_maximo, tipo);
}

window.entregarTrabalho = function(idAtividade) {
    alert(`📤 Entregando trabalho da atividade #${idAtividade}\n\nEsta funcionalidade será implementada em breve!`);
}

window.editarAtividade = function(idAtividade) {
    alert(`✏️ Editando atividade #${idAtividade}\n\nEsta funcionalidade será implementada em breve!`);
}

console.log('✅ atividades.js carregado com sucesso!');