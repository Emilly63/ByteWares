// routes/auth.js
import express from 'express';
import { generateToken, comparePassword } from '../middlewares/auth.js';
import { initiate2FA, verify2FACode } from '../middlewares/twoFAMiddleware.js';

const router = express.Router();

// Dados mock de usuários (substitua pelo seu banco)
const usuarios = [
    {
        id: 1,
        nome: 'Professor Silva',
        email: 'prof.silva@email.com',
        senha: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
        tipo: 'professor',
        ativo: true,
        twoFAEnabled: true
    },
    {
        id: 2,
        nome: 'Aluno João',
        email: 'joao@email.com',
        senha: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
        tipo: 'aluno',
        ativo: true,
        twoFAEnabled: false
    },
    {
        id: 3,
        nome: 'Aluna Maria',
        email: 'maria@email.com',
        senha: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
        tipo: 'aluno',
        ativo: true,
        twoFAEnabled: true
    }
];

/**
 * @route POST /api/auth/login
 * @desc Login de usuário com suporte a 2FA
 */
router.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;
        
        console.log('🔐 Tentativa de login:', email);
        
        if (!email || !senha) {
            return res.status(400).json({
                success: false,
                error: 'Email e senha são obrigatórios'
            });
        }
        
        // Buscar usuário
        const usuario = usuarios.find(u => u.email === email);
        
        if (!usuario) {
            return res.status(401).json({
                success: false,
                error: 'Credenciais inválidas'
            });
        }
        
        // Verificar senha (em produção, use bcrypt.compare)
        if (senha !== 'password') {
            return res.status(401).json({
                success: false,
                error: 'Credenciais inválidas'
            });
        }
        
        // Se 2FA estiver habilitado, iniciar processo
        if (usuario.twoFAEnabled) {
            try {
                await initiate2FA(usuario);
                
                return res.json({
                    success: true,
                    requires2FA: true,
                    message: 'Código de verificação enviado por email',
                    email: email
                });
            } catch (emailError) {
                console.error('❌ Erro ao enviar email 2FA:', emailError);
                return res.status(500).json({
                    success: false,
                    error: 'Erro ao enviar código de verificação. Tente novamente.'
                });
            }
        }
        
        // Login sem 2FA
        const token = generateToken(usuario);
        
        res.json({
            success: true,
            requires2FA: false,
            message: 'Login realizado com sucesso',
            token: token,
            user: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });
        
    } catch (error) {
        console.error('💥 Erro no login:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno no servidor'
        });
    }
});

/**
 * @route POST /api/auth/verify-2fa
 * @desc Verificar código 2FA
 */
router.post('/verify-2fa', async (req, res) => {
    try {
        const { email, code } = req.body;
        
        console.log(`🔐 Verificando código 2FA para: ${email}`);
        
        if (!email || !code) {
            return res.status(400).json({
                success: false,
                error: 'Email e código são obrigatórios'
            });
        }
        
        // Verificar código
        const result = verify2FACode(email, code);
        
        if (!result.success) {
            return res.status(401).json(result);
        }
        
        // Gerar token JWT
        const token = generateToken(result.user);
        
        res.json({
            success: true,
            message: 'Verificação realizada com sucesso',
            token: token,
            user: {
                id: result.user.id,
                nome: result.user.nome,
                email: result.user.email,
                tipo: result.user.tipo
            }
        });
        
    } catch (error) {
        console.error('💥 Erro na verificação 2FA:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno no servidor'
        });
    }
});

/**
 * @route POST /api/auth/resend-2fa
 * @desc Reenviar código 2FA
 */
router.post('/resend-2fa', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email é obrigatório'
            });
        }
        
        // Buscar usuário
        const usuario = usuarios.find(u => u.email === email);
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                error: 'Usuário não encontrado'
            });
        }
        
        if (!usuario.twoFAEnabled) {
            return res.status(400).json({
                success: false,
                error: '2FA não está habilitado para este usuário'
            });
        }
        
        // Reenviar código
        await initiate2FA(usuario);
        
        res.json({
            success: true,
            message: 'Novo código de verificação enviado'
        });
        
    } catch (error) {
        console.error('💥 Erro ao reenviar código 2FA:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno no servidor'
        });
    }
});

/**
 * @route POST /api/auth/toggle-2fa
 * @desc Ativar/desativar 2FA para usuário
 */
router.post('/toggle-2fa', async (req, res) => {
    try {
        const { email, enable } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email é obrigatório'
            });
        }
        
        // Buscar usuário
        const usuario = usuarios.find(u => u.email === email);
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                error: 'Usuário não encontrado'
            });
        }
        
        // Atualizar status do 2FA
        usuario.twoFAEnabled = enable;
        
        res.json({
            success: true,
            message: `2FA ${enable ? 'ativado' : 'desativado'} com sucesso`,
            twoFAEnabled: usuario.twoFAEnabled
        });
        
    } catch (error) {
        console.error('💥 Erro ao alterar 2FA:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno no servidor'
        });
    }
});

export default router;