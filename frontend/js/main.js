// js/main.js - INICIALIZAÇÃO CORRIGIDA

// =============================================
// VARIÁVEIS GLOBAIS
// =============================================

let currentUser = null;
let token = localStorage.getItem('token');
let isDarkMode = localStorage.getItem('darkMode') === 'true';

// =============================================
// FUNÇÃO SHOWTAB CORRIGIDA
// =============================================

function showTab(tabName) {
    console.log('🔧 showTab chamada:', tabName);
    
    try {
        // 1. Esconde todas as abas
        const tabs = document.querySelectorAll('.tab-content > div');
        tabs.forEach(tab => {
            tab.classList.add('hidden');
        });
        
        // 2. Remove active de todos os botões
        const buttons = document.querySelectorAll('.nav-tab');
        buttons.forEach(btn => {
            btn.classList.remove('active');
        });
        
        // 3. Mostra aba selecionada
        const targetTab = document.getElementById(tabName + '-tab');
        if (targetTab) {
            targetTab.classList.remove('hidden');
            console.log('✅ Aba mostrada:', tabName);
        } else {
            console.error('❌ Aba não encontrada:', tabName + '-tab');
            return;
        }
        
        // 4. Ativa botão clicado (usando event global)
        if (window.event && window.event.currentTarget) {
            window.event.currentTarget.classList.add('active');
        }
        
        // 5. Carrega conteúdo específico
        loadTabContent(tabName);
        
    } catch (error) {
        console.error('💥 Erro em showTab:', error);
    }
}

// =============================================
// FUNÇÕES DE TEMA CORRIGIDAS
// =============================================

function toggleTheme() {
    console.log('🌙 Alternando tema...');
    
    const body = document.body;
    const themeIcon = document.getElementById('theme-icon');
    
    // Alternar classe dark-mode
    body.classList.toggle('dark-mode');
    
    // Atualizar estado
    isDarkMode = body.classList.contains('dark-mode');
    
    console.log('✅ Tema atual:', isDarkMode ? 'escuro' : 'claro');
    
    // Atualizar ícone
    if (themeIcon) {
        if (isDarkMode) {
            themeIcon.className = 'fas fa-sun';
            console.log('🔆 Ícone alterado para sol');
        } else {
            themeIcon.className = 'fas fa-moon';
            console.log('🌙 Ícone alterado para lua');
        }
    }
    
    // Salvar preferência
    localStorage.setItem('darkMode', isDarkMode);
}

function applySavedTheme() {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    const body = document.body;
    const themeIcon = document.getElementById('theme-icon');
    
    if (savedDarkMode) {
        body.classList.add('dark-mode');
        if (themeIcon) {
            themeIcon.className = 'fas fa-sun';
        }
        isDarkMode = true;
    } else {
        body.classList.remove('dark-mode');
        if (themeIcon) {
            themeIcon.className = 'fas fa-moon';
        }
        isDarkMode = false;
    }
    
    console.log('🎨 Tema aplicado:', isDarkMode ? 'escuro' : 'claro');
}

// =============================================
// OUTRAS FUNÇÕES (mantenha as existentes)
// =============================================


// js/main.js - FUNÇÃO setAccessibility CORRIGIDA

function setAccessibility(enable) {
    console.log('♿ Acessibilidade:', enable ? 'ativada' : 'desativada');
    
    try {
        // Esconder tela de acessibilidade
        document.getElementById('accessibility-screen').classList.add('hidden');
        
        if (enable) {
            // Ativar sistema de voz se disponível
            if (typeof sistemaVoz !== 'undefined') {
                sistemaVoz.ativar();
                console.log('🎤 Sistema de voz ativado');
            }
            
            // Mostrar feedback
            showNotification('Acessibilidade ativada!', 'success');
        }
        
        // Mostrar dashboard
        document.getElementById('dashboard').classList.remove('hidden');
        
        // Carregar aba inicial
        showTab('inicio');
        
        console.log('✅ Tela de acessibilidade processada com sucesso');
        
    } catch (error) {
        console.error('💥 Erro em setAccessibility:', error);
        
        // Fallback: tentar mostrar o dashboard mesmo com erro
        document.getElementById('accessibility-screen').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        showTab('inicio');
    }
}

// Função auxiliar para mostrar notificações
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Mostrar animação
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}
// ... (mantenha as funções loadDashboard, loadCursos, etc.)

// =============================================
// INICIALIZAÇÃO CORRIGIDA
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Sistema inicializando...');
    
    // 1. Aplicar tema salvo
    applySavedTheme();
    
    // 2. Verificar autenticação
    if (typeof checkAuth === 'function') {
        checkAuth();
    }
    
    // 3. Configurar botão criar atividade
    const btnCriarAtividade = document.getElementById('btn-criar-atividade');
    if (btnCriarAtividade) {
        btnCriarAtividade.onclick = criarAtividade;
    }
    
    // 4. Configurar botão de tema
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    console.log('✅ Sistema inicializado com sucesso!');
});

// =============================================
// FUNÇÕES GLOBAIS
// =============================================

window.showTab = showTab;
window.toggleTheme = toggleTheme;
window.applySavedTheme = applySavedTheme;

console.log('✅ main.js carregado com sucesso!');