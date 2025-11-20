// js/auth.js - ATUALIZADO PARA TRABALHAR COM ROUTES
console.log('🔐 auth.js carregado - Integração com Routes');

const API_BASE_URL = '/api/auth'; // Agora usando as routes do backend

// Função de login atualizada
async function login() {
    try {
        const email = document.getElementById('login-email').value;
        const senha = document.getElementById('login-senha').value;
        
        console.log('🔐 Tentando login via API:', email);

        if (!email || !senha) {
            alert('Email e senha são obrigatórios');
            return;
        }

        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, senha })
        });

        const data = await response.json();

        if (data.success) {
            if (data.requires2FA) {
                show2FAScreen(email);
                alert('📧 Código de verificação enviado para seu email!');
            } else {
                handleLoginSuccess(data);
            }
        } else {
            alert(data.error || 'Erro no login');
        }

    } catch (error) {
        console.error('💥 Erro no login:', error);
        alert('Erro de conexão. Tente novamente.');
    }
}

// Verificar código 2FA
async function verify2FACode() {
    try {
        const code = document.getElementById('twofa-code').value;
        const email = document.getElementById('twofa-email').textContent;
        
        if (!code || code.length !== 6) {
            alert('Por favor, insira um código de 6 dígitos');
            return;
        }

        console.log(`🔐 Verificando código 2FA para: ${email}`);

        const response = await fetch(`${API_BASE_URL}/verify-2fa`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, code })
        });

        const data = await response.json();

        if (data.success) {
            handleLoginSuccess(data);
        } else {
            alert(data.error || 'Código inválido');
            // Limpar campo em caso de erro
            document.getElementById('twofa-code').value = '';
            document.getElementById('twofa-code').focus();
        }

    } catch (error) {
        console.error('💥 Erro na verificação 2FA:', error);
        alert('Erro de conexão. Tente novamente.');
    }
}

// Reenviar código 2FA
async function resend2FACode() {
    try {
        const email = document.getElementById('twofa-email').textContent;
        
        console.log(`🔄 Reenviando código 2FA para: ${email}`);

        const response = await fetch(`${API_BASE_URL}/resend-2fa`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (data.success) {
            alert('✅ Novo código enviado! Verifique seu email.');
            startExpiryCounter(); // Reiniciar contador
        } else {
            alert(data.error || 'Erro ao reenviar código');
        }

    } catch (error) {
        console.error('💥 Erro ao reenviar código:', error);
        alert('Erro de conexão. Tente novamente.');
    }
}

// Mostrar tela de verificação 2FA
function show2FAScreen(email) {
    document.getElementById('login-screen').classList.add('hidden');
    
    const twoFAScreen = document.getElementById('twofa-screen');
    const twoFAEmail = document.getElementById('twofa-email');
    
    if (twoFAEmail) {
        twoFAEmail.textContent = email;
    }
    
    twoFAScreen.classList.remove('hidden');
    
    // Configurar input do código
    const codeInput = document.getElementById('twofa-code');
    if (codeInput) {
        codeInput.value = '';
        codeInput.focus();
        
        codeInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.replace(/\D/g, '');
            if (e.target.value.length > 6) {
                e.target.value = e.target.value.slice(0, 6);
            }
        });
    }
    
    startExpiryCounter();
}

// Processar login bem-sucedido
function handleLoginSuccess(data) {
    console.log('✅ Login bem-sucedido:', data.user.nome);
    
    // Salvar token e usuário
    token = data.token;
    currentUser = data.user;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    
    // Mostrar tela de acessibilidade/dashboard
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('twofa-screen').classList.add('hidden');
    document.getElementById('accessibility-screen').classList.remove('hidden');
    
    // Atualizar interface
    updateUserInterface();
    
    alert(`Bem-vindo, ${data.user.nome}!`);
}

// ... (mantenha as outras funções: startExpiryCounter, backToLogin, etc.)

// Registrar funções globais
window.login = login;
window.verify2FACode = verify2FACode;
window.resend2FACode = resend2FACode;
window.backToLogin = backToLogin;

console.log('✅ Sistema de autenticação com 2FA integrado com routes!');