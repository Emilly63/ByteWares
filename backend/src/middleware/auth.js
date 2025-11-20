// middlewares/twoFAMiddleware.js
import nodemailer from 'nodemailer';
import crypto from 'crypto';

// Armazenamento temporário de códigos 2FA (em produção, use Redis)
const twoFACodes = new Map();

// Configuração do Nodemailer
const createEmailTransporter = () => {
    return nodemailer.createTransporter({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER || 'seu.email@gmail.com',
            pass: process.env.SMTP_PASS || 'sua_senha_de_app'
        }
    });
};

/**
 * Gerar código 2FA de 6 dígitos
 */
export const generate2FACode = () => {
    return crypto.randomInt(100000, 999999).toString();
};

/**
 * Enviar código 2FA por email (REAL)
 */
export const send2FAEmail = async (email, code, userName) => {
    try {
        const transporter = createEmailTransporter();
        
        const mailOptions = {
            from: process.env.SMTP_FROM || '"ByteWave Educação" <noreply@bytewave.com>',
            to: email,
            subject: '🔐 Código de Verificação - ByteWave',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
                        <h1>🔐 ByteWave Educação</h1>
                        <h2>Verificação em Duas Etapas</h2>
                    </div>
                    
                    <div style="padding: 30px; background: #f8f9fa;">
                        <p>Olá <strong>${userName}</strong>,</p>
                        
                        <p>Use o código abaixo para completar seu login no sistema ByteWave:</p>
                        
                        <div style="font-size: 32px; font-weight: bold; text-align: center; color: #2563eb; 
                                  margin: 30px 0; padding: 20px; background: white; border-radius: 10px; 
                                  border: 2px dashed #2563eb; letter-spacing: 8px;">
                            ${code}
                        </div>
                        
                        <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <strong>⚠️ Importante:</strong>
                            <ul style="margin: 10px 0;">
                                <li>Este código expira em 5 minutos</li>
                                <li>Não compartilhe este código com ninguém</li>
                                <li>Caso não tenha solicitado este código, ignore este email</li>
                            </ul>
                        </div>
                    </div>
                    
                    <div style="padding: 20px; text-align: center; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb;">
                        <p>Atenciosamente,<br><strong>Equipe ByteWave Educação</strong></p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Email 2FA enviado para: ${email}`);
        return { success: true };
        
    } catch (error) {
        console.error('❌ Erro ao enviar email 2FA:', error);
        throw new Error('Falha ao enviar código de verificação');
    }
};

/**
 * Iniciar processo 2FA para um usuário
 */
export const initiate2FA = async (user) => {
    const code = generate2FACode();
    const expiresAt = Date.now() + (5 * 60 * 1000); // 5 minutos
    
    // Armazenar código temporariamente
    twoFACodes.set(user.email, {
        code: code,
        expiresAt: expiresAt,
        attempts: 0,
        user: user
    });
    
    // Enviar email REAL
    await send2FAEmail(user.email, code, user.nome);
    
    return { success: true, message: 'Código de verificação enviado' };
};

/**
 * Verificar código 2FA
 */
export const verify2FACode = (email, code) => {
    const twoFAData = twoFACodes.get(email);
    
    if (!twoFAData) {
        return { success: false, error: 'Código não encontrado ou expirado' };
    }
    
    // Verificar expiração
    if (Date.now() > twoFAData.expiresAt) {
        twoFACodes.delete(email);
        return { success: false, error: 'Código expirado' };
    }
    
    // Verificar tentativas
    if (twoFAData.attempts >= 3) {
        twoFACodes.delete(email);
        return { success: false, error: 'Número máximo de tentativas excedido' };
    }
    
    // Verificar código
    if (code !== twoFAData.code) {
        twoFAData.attempts++;
        twoFACodes.set(email, twoFAData);
        
        const attemptsLeft = 3 - twoFAData.attempts;
        return { 
            success: false, 
            error: `Código inválido. ${attemptsLeft} tentativa(s) restante(s).` 
        };
    }
    
    // Código correto - limpar e retornar sucesso
    twoFACodes.delete(email);
    return { success: true, user: twoFAData.user };
};

/**
 * Limpar códigos expirados
 */
export const cleanupExpiredCodes = () => {
    const now = Date.now();
    for (const [email, data] of twoFACodes.entries()) {
        if (now > data.expiresAt) {
            twoFACodes.delete(email);
        }
    }
};

// Limpar códigos expirados a cada 10 minutos
setInterval(cleanupExpiredCodes, 10 * 60 * 1000);

export default {
    generate2FACode,
    send2FAEmail,
    initiate2FA,
    verify2FACode,
    cleanupExpiredCodes
};