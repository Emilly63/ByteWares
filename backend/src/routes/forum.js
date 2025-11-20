// ========== FUNÇÕES DO FÓRUM ==========

// Sistema de moderação
const moderationSystem = {
    badWords: [
        'palavrão1', 'palavrão2', 'palavrão3', 'idiota', 'estúpido', 'imbecil',
        'burro', 'retardado', 'mongol', 'debil', 'analfabeto', 'ignorante',
        'racista', 'preconceito', 'xenofobia', 'homofobia', 'machismo', 'sexismo',
        'vou te matar', 'vou te bater', 'te pego', 'cuidado', 'ameaça',
        'compre agora', 'oferta imperdível', 'ganhe dinheiro', 'clique aqui'
    ],

    analyzeContent(content) {
        const violations = [];
        const contentLower = content.toLowerCase();
        
        // Verificar palavras proibidas
        this.badWords.forEach(word => {
            if (contentLower.includes(word.toLowerCase())) {
                violations.push({
                    type: 'BAD_WORD',
                    severity: 'HIGH',
                    message: `Palavra inadequada detectada: ${word}`,
                    word: word
                });
            }
        });

        // Verificar conteúdo em CAPS LOCK (gritando)
        const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
        if (capsRatio > 0.7 && content.length > 10) {
            violations.push({
                type: 'EXCESSIVE_CAPS',
                severity: 'LOW',
                message: 'Uso excessivo de letras maiúsculas'
            });
        }

        return {
            hasViolations: violations.length > 0,
            violations: violations,
            approved: violations.length === 0
        };
    },

    filterContent(content) {
        let filteredContent = content;
        
        this.badWords.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            filteredContent = filteredContent.replace(regex, '[***]');
        });

        return filteredContent;
    }
};

// Dados do fórum
let forumPosts = [
    {
        id: 1,
        titulo: 'Dúvida sobre desenvolvimento web - HTML e CSS',
        conteudo: 'Estou com dificuldades em entender o posicionamento com CSS Grid e Flexbox. Alguém poderia me explicar a diferença prática entre os dois? 🤔\n\nEstou desenvolvendo um site responsivo e gostaria de saber qual seria a melhor abordagem.',
        conteudo_original: 'Estou com dificuldades em entender o posicionamento com CSS Grid e Flexbox. Alguém poderia me explicar a diferença prática entre os dois? 🤔\n\nEstou desenvolvendo um site responsivo e gostaria de saber qual seria a melhor abordagem.',
        categoria: 'Desenvolvimento Web',
        visualizacoes: 47,
        respostas: 8,
        status: 'ativo',
        moderado: true,
        permite_respostas: true,
        fixado: false,
        criado_em: new Date('2024-01-14T10:30:00').toISOString(),
        autor_nome: 'Aluno João',
        autor_id: 2,
        ultima_resposta: new Date('2024-01-14T16:45:00').toISOString(),
        analise_moderacao: {
            aprovado: true,
            violacoes: [],
            risco: 'LOW',
            filtrado: false
        }
    },
    {
        id: 2,
        titulo: 'Problema com JavaScript - Event listeners',
        conteudo: 'Meus event listeners não estão funcionando corretamente após carregar conteúdo via AJAX. Alguém já passou por isso?\n\nCódigo do problema:\n```javascript\ndocument.addEventListener(\"DOMContentLoaded\", function() {\n    // meus listeners aqui\n});\n```',
        conteudo_original: 'Meus event listeners não estão funcionando corretamente após carregar conteúdo via AJAX. Alguém já passou por isso?\n\nCódigo do problema:\n```javascript\ndocument.addEventListener(\"DOMContentLoaded\", function() {\n    // meus listeners aqui\n});\n```',
        categoria: 'JavaScript',
        visualizacoes: 32,
        respostas: 5,
        status: 'ativo',
        moderado: true,
        permite_respostas: true,
        fixado: false,
        criado_em: new Date('2024-01-15T14:20:00').toISOString(),
        autor_nome: 'Aluna Maria',
        autor_id: 3,
        ultima_resposta: new Date('2024-01-15T18:30:00').toISOString(),
        analise_moderacao: {
            aprovado: true,
            violacoes: [],
            risco: 'LOW',
            filtrado: false
        }
    }
];

let forumRespostas = [
    {
        id: 1,
        id_post: 1,
        conteudo: 'Ótima pergunta! A principal diferença é que Flexbox é unidimensional (trabalha em uma linha OU coluna) enquanto Grid é bidimensional (linhas E colunas).\n\nUse Flexbox para componentes menores e alinhamentos simples. Use Grid para layouts complexos da página.',
        conteudo_original: 'Ótima pergunta! A principal diferença é que Flexbox é unidimensional (trabalha em uma linha OU coluna) enquanto Grid é bidimensional (linhas E colunas).\n\nUse Flexbox para componentes menores e alinhamentos simples. Use Grid para layouts complexos da página.',
        status: 'ativo',
        moderado: true,
        criado_em: new Date('2024-01-14T11:15:00').toISOString(),
        autor_nome: 'Professor Silva',
        autor_id: 1,
        analise_moderacao: {
            aprovado: true,
            violacoes: [],
            risco: 'LOW',
            filtrado: false
        },
        marcada_como_solucao: true
    }
];

// Carregar fórum
function loadForum() {
    const forumTab = document.getElementById('rede-social-tab');
    
    forumTab.innerHTML = `
        <h2><i class="fas fa-comments"></i> Fórum Acadêmico</h2>
        
        <!-- Filtros e Controles -->
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                <h3 style="margin: 0;"><i class="fas fa-filter"></i> Filtros</h3>
                <button class="btn btn-primary" onclick="openNewPostModal()">
                    <i class="fas fa-plus"></i> Nova Discussão
                </button>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label>Categoria</label>
                    <select id="forum-categoria" class="form-control" onchange="filtrarForum()">
                        <option value="todas">Todas as Categorias</option>
                        <option value="Desenvolvimento Web">Desenvolvimento Web</option>
                        <option value="JavaScript">JavaScript</option>
                        <option value="Backend">Backend</option>
                        <option value="Mobile">Mobile</option>
                        <option value="Geral">Geral</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Status</label>
                    <select id="forum-status" class="form-control" onchange="filtrarForum()">
                        <option value="todos">Todos</option>
                        <option value="ativo">Ativos</option>
                        <option value="resolvido">Resolvidos</option>
                        <option value="fixado">Fixados</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Buscar</label>
                    <input type="text" id="forum-busca" class="form-control" placeholder="Buscar discussões..." onkeyup="filtrarForum()">
                </div>
            </div>
        </div>

        <!-- Lista de Discussões -->
        <div id="forum-posts-list">
            <!-- Posts serão carregados aqui -->
        </div>
    `;

    loadForumPosts();
}

// Carregar posts do fórum
function loadForumPosts() {
    const postsList = document.getElementById('forum-posts-list');
    
    if (forumPosts.length === 0) {
        postsList.innerHTML = `
            <div class="card text-center">
                <i class="fas fa-comments" style="font-size: 3em; color: var(--info); margin-bottom: 16px;"></i>
                <h3>Nenhuma discussão encontrada</h3>
                <p style="color: var(--text-secondary);">Seja o primeiro a iniciar uma discussão!</p>
                <button class="btn btn-primary mt-3" onclick="openNewPostModal()">
                    <i class="fas fa-plus"></i> Criar Primeira Discussão
                </button>
            </div>
        `;
        return;
    }

    let html = '';
    forumPosts.forEach(post => {
        const dataCriacao = new Date(post.criado_em).toLocaleDateString('pt-BR');
        const ultimaResposta = post.ultima_resposta ? new Date(post.ultima_resposta).toLocaleDateString('pt-BR') : 'Nenhuma';
        
        // Buscar respostas do post
        const respostasPost = forumRespostas.filter(resp => resp.id_post === post.id && resp.status === 'ativo');
        const temSolucao = respostasPost.some(resp => resp.marcada_como_solucao);

        html += `
            <div class="post-card ${post.fixado ? 'activity-item prioridade-alta' : 'activity-item'}">
                <div class="activity-header">
                    <div class="activity-title-section">
                        <h3 class="activity-title">
                            <i class="fas fa-${post.fixado ? 'thumbtack' : 'comments'}"></i>
                            ${post.titulo}
                            ${post.fixado ? '<span class="badge badge-warning">Fixado</span>' : ''}
                            ${temSolucao ? '<span class="badge badge-success">Resolvido</span>' : ''}
                            <span class="badge badge-secondary">${post.categoria}</span>
                        </h3>
                        <p class="activity-description">${post.conteudo.substring(0, 150)}${post.conteudo.length > 150 ? '...' : ''}</p>
                    </div>
                    <div class="activity-status-section">
                        <span class="badge ${post.status === 'ativo' ? 'badge-success' : 'badge-secondary'}">
                            ${post.status === 'ativo' ? 'Ativo' : 'Fechado'}
                        </span>
                        <span class="badge badge-primary">${post.visualizacoes} 👁️</span>
                    </div>
                </div>
                <div class="activity-details">
                    <div class="activity-info">
                        <div class="info-item">
                            <i class="fas fa-user"></i>
                            <span>${post.autor_nome}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-calendar"></i>
                            <span>Criado: ${dataCriacao}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-reply"></i>
                            <span>${post.respostas} respostas</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-clock"></i>
                            <span>Última: ${ultimaResposta}</span>
                        </div>
                    </div>
                    <div class="activity-actions">
                        <button class="btn btn-info btn-sm" onclick="verDiscussao(${post.id})">
                            <i class="fas fa-eye"></i> Ver Discussão
                        </button>
                        ${user.tipo === 'professor' ? `
                            <button class="btn btn-warning btn-sm" onclick="toggleFixarPost(${post.id})">
                                <i class="fas fa-${post.fixado ? 'times' : 'thumbtack'}"></i> ${post.fixado ? 'Desfixar' : 'Fixar'}
                            </button>
                        ` : ''}
                        ${post.autor_id === user.id ? `
                            <button class="btn btn-danger btn-sm" onclick="excluirPost(${post.id})">
                                <i class="fas fa-trash"></i> Excluir
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });
    
    postsList.innerHTML = html;
}

// Filtrar fórum
function filtrarForum() {
    const categoria = document.getElementById('forum-categoria').value;
    const status = document.getElementById('forum-status').value;
    const busca = document.getElementById('forum-busca').value.toLowerCase();

    const postsFiltrados = forumPosts.filter(post => {
        // Filtro por categoria
        if (categoria !== 'todas' && post.categoria !== categoria) return false;
        
        // Filtro por status
        if (status === 'resolvido') {
            const respostas = forumRespostas.filter(resp => resp.id_post === post.id);
            const temSolucao = respostas.some(resp => resp.marcada_como_solucao);
            if (!temSolucao) return false;
        } else if (status === 'fixado' && !post.fixado) return false;
        else if (status === 'ativo' && post.status !== 'ativo') return false;
        
        // Filtro por busca
        if (busca && !post.titulo.toLowerCase().includes(busca) && !post.conteudo.toLowerCase().includes(busca)) return false;
        
        return true;
    });

    const postsList = document.getElementById('forum-posts-list');
    
    if (postsFiltrados.length === 0) {
        postsList.innerHTML = `
            <div class="card text-center">
                <i class="fas fa-search" style="font-size: 3em; color: var(--info); margin-bottom: 16px;"></i>
                <h3>Nenhuma discussão encontrada</h3>
                <p style="color: var(--text-secondary);">Tente alterar os filtros ou termos da busca.</p>
            </div>
        `;
        return;
    }

    let html = '';
    postsFiltrados.forEach(post => {
        const dataCriacao = new Date(post.criado_em).toLocaleDateString('pt-BR');
        const ultimaResposta = post.ultima_resposta ? new Date(post.ultima_resposta).toLocaleDateString('pt-BR') : 'Nenhuma';
        const respostasPost = forumRespostas.filter(resp => resp.id_post === post.id && resp.status === 'ativo');
        const temSolucao = respostasPost.some(resp => resp.marcada_como_solucao);

        html += `
            <div class="post-card ${post.fixado ? 'activity-item prioridade-alta' : 'activity-item'}">
                <div class="activity-header">
                    <div class="activity-title-section">
                        <h3 class="activity-title">
                            <i class="fas fa-${post.fixado ? 'thumbtack' : 'comments'}"></i>
                            ${post.titulo}
                            ${post.fixado ? '<span class="badge badge-warning">Fixado</span>' : ''}
                            ${temSolucao ? '<span class="badge badge-success">Resolvido</span>' : ''}
                            <span class="badge badge-secondary">${post.categoria}</span>
                        </h3>
                        <p class="activity-description">${post.conteudo.substring(0, 150)}${post.conteudo.length > 150 ? '...' : ''}</p>
                    </div>
                    <div class="activity-status-section">
                        <span class="badge ${post.status === 'ativo' ? 'badge-success' : 'badge-secondary'}">
                            ${post.status === 'ativo' ? 'Ativo' : 'Fechado'}
                        </span>
                        <span class="badge badge-primary">${post.visualizacoes} 👁️</span>
                    </div>
                </div>
                <div class="activity-details">
                    <div class="activity-info">
                        <div class="info-item">
                            <i class="fas fa-user"></i>
                            <span>${post.autor_nome}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-calendar"></i>
                            <span>Criado: ${dataCriacao}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-reply"></i>
                            <span>${post.respostas} respostas</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-clock"></i>
                            <span>Última: ${ultimaResposta}</span>
                        </div>
                    </div>
                    <div class="activity-actions">
                        <button class="btn btn-info btn-sm" onclick="verDiscussao(${post.id})">
                            <i class="fas fa-eye"></i> Ver Discussão
                        </button>
                        ${user.tipo === 'professor' ? `
                            <button class="btn btn-warning btn-sm" onclick="toggleFixarPost(${post.id})">
                                <i class="fas fa-${post.fixado ? 'times' : 'thumbtack'}"></i> ${post.fixado ? 'Desfixar' : 'Fixar'}
                            </button>
                        ` : ''}
                        ${post.autor_id === user.id ? `
                            <button class="btn btn-danger btn-sm" onclick="excluirPost(${post.id})">
                                <i class="fas fa-trash"></i> Excluir
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });
    
    postsList.innerHTML = html;
}

// Modal para nova discussão
function openNewPostModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-plus"></i> Nova Discussão</h3>
                <button class="modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</button>
            </div>
            
            <div class="form-group">
                <label>Título da Discussão</label>
                <input type="text" id="novo-post-titulo" class="form-control" placeholder="Ex: Dúvida sobre CSS Grid" maxlength="200">
            </div>
            
            <div class="form-group">
                <label>Categoria</label>
                <select id="novo-post-categoria" class="form-control">
                    <option value="Desenvolvimento Web">Desenvolvimento Web</option>
                    <option value="JavaScript">JavaScript</option>
                    <option value="Backend">Backend</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Geral">Geral</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Conteúdo</label>
                <textarea id="novo-post-conteudo" class="form-control" placeholder="Descreva sua dúvida ou discussão..." rows="6"></textarea>
                <div class="field-error hidden" id="moderacao-aviso">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span id="moderacao-mensagem"></span>
                </div>
            </div>
            
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Cancelar</button>
                <button class="btn btn-primary" onclick="criarNovaDiscussao()">
                    <i class="fas fa-paper-plane"></i> Criar Discussão
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Criar nova discussão
function criarNovaDiscussao() {
    const titulo = document.getElementById('novo-post-titulo').value.trim();
    const categoria = document.getElementById('novo-post-categoria').value;
    const conteudo = document.getElementById('novo-post-conteudo').value.trim();
    
    if (!titulo || !conteudo) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    // Análise de moderação
    const analise = moderationSystem.analyzeContent(conteudo);
    let conteudoFinal = conteudo;
    let conteudoFiltrado = false;
    
    if (analise.hasViolations) {
        conteudoFinal = moderationSystem.filterContent(conteudo);
        conteudoFiltrado = true;
        
        // Mostrar aviso de moderação
        const aviso = document.getElementById('moderacao-aviso');
        const mensagem = document.getElementById('moderacao-mensagem');
        aviso.classList.remove('hidden');
        mensagem.textContent = 'Seu conteúdo foi analisado e algumas partes foram filtradas.';
        
        if (!confirm('Seu conteúdo contém palavras que foram filtradas. Deseja publicar mesmo assim?')) {
            return;
        }
    }
    
    // Criar novo post
    const novoPost = {
        id: forumPosts.length + 1,
        titulo: titulo,
        conteudo: conteudoFinal,
        conteudo_original: conteudo,
        categoria: categoria,
        visualizacoes: 0,
        respostas: 0,
        status: 'ativo',
        moderado: true,
        permite_respostas: true,
        fixado: false,
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
        autor_nome: user.nome,
        autor_id: user.id,
        ultima_resposta: new Date().toISOString(),
        analise_moderacao: {
            aprovado: analise.approved,
            violacoes: analise.violations,
            risco: analise.violations.length > 0 ? 'MEDIUM' : 'LOW',
            filtrado: conteudoFiltrado
        }
    };
    
    forumPosts.unshift(novoPost);
    
    // Fechar modal e recarregar
    document.querySelector('.modal-overlay').remove();
    loadForumPosts();
    
    // Mostrar mensagem apropriada
    if (conteudoFiltrado) {
        alert('Discussão criada com sucesso! (Conteúdo filtrado pela moderação)');
    } else {
        alert('Discussão criada com sucesso!');
    }
}

// Ver discussão completa
function verDiscussao(postId) {
    const post = forumPosts.find(p => p.id === postId);
    if (!post) return;
    
    // Incrementar visualizações
    post.visualizacoes++;
    
    const respostas = forumRespostas.filter(resp => resp.id_post === postId && resp.status === 'ativo');
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content modal-lg">
            <div class="modal-header">
                <h3><i class="fas fa-comments"></i> ${post.titulo}</h3>
                <button class="modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</button>
            </div>
            
            <!-- Post Principal -->
            <div class="post-card" style="margin-bottom: 20px;">
                <div class="activity-header">
                    <div class="activity-title-section">
                        <h4 class="activity-title">
                            <i class="fas fa-user"></i>
                            ${post.autor_nome}
                            <span class="badge badge-secondary">${post.categoria}</span>
                            ${post.fixado ? '<span class="badge badge-warning">Fixado</span>' : ''}
                        </h4>
                        <p class="activity-description" style="white-space: pre-wrap;">${post.conteudo}</p>
                    </div>
                    <div class="activity-status-section">
                        <span class="badge badge-primary">${post.visualizacoes} visualizações</span>
                    </div>
                </div>
                <div class="activity-details">
                    <div class="activity-info">
                        <div class="info-item">
                            <i class="fas fa-calendar"></i>
                            <span>${new Date(post.criado_em).toLocaleString('pt-BR')}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Respostas -->
            <h4><i class="fas fa-reply"></i> Respostas (${respostas.length})</h4>
            
            ${respostas.length === 0 ? `
                <div class="card text-center">
                    <i class="fas fa-comment-slash" style="font-size: 2em; color: var(--text-secondary); margin-bottom: 16px;"></i>
                    <p style="color: var(--text-secondary);">Nenhuma resposta ainda. Seja o primeiro a responder!</p>
                </div>
            ` : ''}
            
            <div id="respostas-lista" style="margin-bottom: 20px;">
                ${respostas.map(resposta => `
                    <div class="post-card ${resposta.marcada_como_solucao ? 'activity-item prioridade-alta' : ''}" style="margin-bottom: 16px;">
                        <div class="activity-header">
                            <div class="activity-title-section">
                                <h5 class="activity-title">
                                    <i class="fas fa-user"></i>
                                    ${resposta.autor_nome}
                                    ${resposta.marcada_como_solucao ? '<span class="badge badge-success">Solução</span>' : ''}
                                </h5>
                                <p class="activity-description" style="white-space: pre-wrap;">${resposta.conteudo}</p>
                            </div>
                        </div>
                        <div class="activity-details">
                            <div class="activity-info">
                                <div class="info-item">
                                    <i class="fas fa-calendar"></i>
                                    <span>${new Date(resposta.criado_em).toLocaleString('pt-BR')}</span>
                                </div>
                            </div>
                            <div class="activity-actions">
                                ${(user.tipo === 'professor' || post.autor_id === user.id) && !resposta.marcada_como_solucao ? `
                                    <button class="btn btn-success btn-sm" onclick="marcarComoSolucao(${resposta.id}, ${post.id})">
                                        <i class="fas fa-check"></i> Marcar como Solução
                                    </button>
                                ` : ''}
                                ${resposta.autor_id === user.id ? `
                                    <button class="btn btn-danger btn-sm" onclick="excluirResposta(${resposta.id}, ${post.id})">
                                        <i class="fas fa-trash"></i> Excluir
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <!-- Formulário de Resposta -->
            ${post.permite_respostas ? `
                <div class="card">
                    <h5><i class="fas fa-reply"></i> Responder</h5>
                    <div class="form-group">
                        <textarea id="nova-resposta-conteudo" class="form-control" placeholder="Escreva sua resposta..." rows="4"></textarea>
                        <div class="field-error hidden" id="resposta-moderacao-aviso">
                            <i class="fas fa-exclamation-triangle"></i>
                            <span id="resposta-moderacao-mensagem"></span>
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="adicionarResposta(${post.id})">
                        <i class="fas fa-paper-plane"></i> Enviar Resposta
                    </button>
                </div>
            ` : `
                <div class="card text-center">
                    <i class="fas fa-lock" style="font-size: 2em; color: var(--warning); margin-bottom: 16px;"></i>
                    <p style="color: var(--text-secondary);">Esta discussão não aceita mais respostas.</p>
                </div>
            `}
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Adicionar resposta
function adicionarResposta(postId) {
    const conteudo = document.getElementById('nova-resposta-conteudo').value.trim();
    
    if (!conteudo) {
        alert('Por favor, escreva uma resposta.');
        return;
    }
    
    // Análise de moderação
    const analise = moderationSystem.analyzeContent(conteudo);
    let conteudoFinal = conteudo;
    let conteudoFiltrado = false;
    
    if (analise.hasViolations) {
        conteudoFinal = moderationSystem.filterContent(conteudo);
        conteudoFiltrado = true;
        
        // Mostrar aviso de moderação
        const aviso = document.getElementById('resposta-moderacao-aviso');
        const mensagem = document.getElementById('resposta-moderacao-mensagem');
        aviso.classList.remove('hidden');
        mensagem.textContent = 'Sua resposta foi analisada e algumas partes foram filtradas.';
        
        if (!confirm('Sua resposta contém palavras que foram filtradas. Deseja enviar mesmo assim?')) {
            return;
        }
    }
    
    const post = forumPosts.find(p => p.id === postId);
    if (!post) return;
    
    const novaResposta = {
        id: forumRespostas.length + 1,
        id_post: postId,
        conteudo: conteudoFinal,
        conteudo_original: conteudo,
        status: 'ativo',
        moderado: true,
        criado_em: new Date().toISOString(),
        autor_nome: user.nome,
        autor_id: user.id,
        analise_moderacao: {
            aprovado: analise.approved,
            violacoes: analise.violations,
            risco: analise.violations.length > 0 ? 'MEDIUM' : 'LOW',
            filtrado: conteudoFiltrado
        },
        marcada_como_solucao: false
    };
    
    forumRespostas.push(novaResposta);
    
    // Atualizar post
    post.respostas++;
    post.ultima_resposta = new Date().toISOString();
    
    // Fechar modal e recarregar
    document.querySelector('.modal-overlay').remove();
    verDiscussao(postId);
    
    // Mostrar mensagem apropriada
    if (conteudoFiltrado) {
        alert('Resposta enviada com sucesso! (Conteúdo filtrado pela moderação)');
    } else {
        alert('Resposta enviada com sucesso!');
    }
}

// Marcar como solução
function marcarComoSolucao(respostaId, postId) {
    const resposta = forumRespostas.find(r => r.id === respostaId);
    if (!resposta) return;
    
    // Remover marcação de outras respostas
    forumRespostas.forEach(r => {
        if (r.id_post === postId) {
            r.marcada_como_solucao = false;
        }
    });
    
    // Marcar esta resposta como solução
    resposta.marcada_como_solucao = true;
    
    alert('Resposta marcada como solução!');
    verDiscussao(postId);
}

// Excluir post
function excluirPost(postId) {
    if (!confirm('Tem certeza que deseja excluir esta discussão?')) return;
    
    const postIndex = forumPosts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
        forumPosts[postIndex].status = 'removido';
        loadForumPosts();
        alert('Discussão excluída com sucesso!');
    }
}

// Excluir resposta
function excluirResposta(respostaId, postId) {
    if (!confirm('Tem certeza que deseja excluir esta resposta?')) return;
    
    const respostaIndex = forumRespostas.findIndex(r => r.id === respostaId);
    if (respostaIndex !== -1) {
        forumRespostas[respostaIndex].status = 'removido';
        
        // Atualizar contador de respostas no post
        const post = forumPosts.find(p => p.id === postId);
        if (post) {
            post.respostas = forumRespostas.filter(r => r.id_post === postId && r.status === 'ativo').length;
        }
        
        verDiscussao(postId);
        alert('Resposta excluída com sucesso!');
    }
}

// Fixar/Desfixar post (apenas professores)
function toggleFixarPost(postId) {
    const post = forumPosts.find(p => p.id === postId);
    if (!post) return;
    
    post.fixado = !post.fixado;
    loadForumPosts();
    
    alert(`Discussão ${post.fixado ? 'fixada' : 'desfixada'} com sucesso!`);
}

// ========== MODIFICAÇÃO NA FUNÇÃO showTab ==========
// Adicionar esta linha na função showTab existente:
function showTab(tabName) {
    console.log('🔧 showTab chamada:', tabName);
    
    // Esconde todas as abas
    const tabs = document.querySelectorAll('.tab-content > div');
    tabs.forEach(tab => tab.classList.add('hidden'));
    
    // Remove active de todos os botões
    const buttons = document.querySelectorAll('.nav-tab');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Mostra aba selecionada
    const targetTab = document.getElementById(tabName + '-tab');
    if (targetTab) targetTab.classList.remove('hidden');
    
    // Ativa botão clicado
    event.currentTarget.classList.add('active');
    
    // Carregar conteúdo específico da aba se necessário
    if (tabName === 'rede-social') {
        loadForum();
    }
}

// ========== ATUALIZAR A ABA REDE SOCIAL NO HTML ==========
// No HTML, mudar o nome da aba de "Rede Social" para "Fórum" e atualizar o onclick:
// <div class="nav-tab" onclick="showTab('rede-social')">
//     <i class="fas fa-comments"></i>
//     Fórum
// </div>