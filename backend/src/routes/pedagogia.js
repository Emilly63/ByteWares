import express from 'express';
import { 
    authenticateToken, 
    requireProfessor,
    requireActiveUser,
    logAuthenticatedRequest 
} from '../middleware/auth.js';

const router = express.Router();

// Dados mock para reservas de sala
let reservas = [
    {
        id: 1,
        id_professor: 1,
        professor_nome: 'Professor Silva',
        sala: 'Sala 1',
        data_reserva: new Date('2024-12-20T08:00:00').toISOString(),
        data_fim: new Date('2024-12-20T10:00:00').toISOString(),
        finalidade: 'Aula de Programação Web',
        status: 'confirmada',
        criado_em: new Date('2024-12-18T10:00:00').toISOString()
    },
    {
        id: 2,
        id_professor: 1,
        professor_nome: 'Professor Silva',
        sala: 'Laboratório IoT',
        data_reserva: new Date('2024-12-21T14:00:00').toISOString(),
        data_fim: new Date('2024-12-21T16:00:00').toISOString(),
        finalidade: 'Prática de IoT',
        status: 'pendente',
        criado_em: new Date('2024-12-18T11:30:00').toISOString()
    }
];

// Dados mock para vouchers
let vouchers = [
    {
        id: 1,
        codigo: '1234567890',
        id_professor: 1,
        professor_nome: 'Professor Silva',
        data_criacao: new Date('2024-12-18T08:00:00').toISOString(),
        data_expiracao: new Date('2024-12-19T08:00:00').toISOString(),
        utilizado: false,
        ativo: true
    },
    {
        id: 2,
        codigo: '0987654321',
        id_professor: 1,
        professor_nome: 'Professor Silva',
        data_criacao: new Date().toISOString(),
        data_expiracao: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 horas
        utilizado: false,
        ativo: true
    }
];

// Salas disponíveis
const salasDisponiveis = [
    'Sala 1',
    'Sala 2', 
    'Sala 3',
    'Sala 4',
    'Sala 5',
    'Laboratório IoT',
    'Laboratório Analíticos'
];

// =============================================
// MIDDLEWARE ESPECÍFICO PARA PEDAGOGIA
// =============================================

/**
 * Middleware para validar dados de reserva
 */
const validateReservaData = (req, res, next) => {
    const { sala, data_reserva, data_fim, finalidade } = req.body;

    if (!sala || !salasDisponiveis.includes(sala)) {
        return res.status(400).json({
            success: false,
            error: `Sala inválida. Salas disponíveis: ${salasDisponiveis.join(', ')}`
        });
    }

    if (!data_reserva || !data_fim) {
        return res.status(400).json({
            success: false,
            error: 'Data de início e fim são obrigatórias'
        });
    }

    const inicio = new Date(data_reserva);
    const fim = new Date(data_fim);
    const agora = new Date();

    if (inicio <= agora) {
        return res.status(400).json({
            success: false,
            error: 'A reserva deve ser para uma data futura'
        });
    }

    if (fim <= inicio) {
        return res.status(400).json({
            success: false,
            error: 'A data de fim deve ser após a data de início'
        });
    }

    // Verificar se a reserva não excede 4 horas
    const duracaoHoras = (fim - inicio) / (1000 * 60 * 60);
    if (duracaoHoras > 4) {
        return res.status(400).json({
            success: false,
            error: 'A reserva não pode exceder 4 horas'
        });
    }

    if (!finalidade || finalidade.trim().length === 0) {
        return res.status(400).json({
            success: false,
            error: 'Finalidade da reserva é obrigatória'
        });
    }

    next();
};

/**
 * Middleware para verificar conflito de reservas
 */
const checkConflitoReserva = (req, res, next) => {
    const { sala, data_reserva, data_fim } = req.body;
    const inicio = new Date(data_reserva);
    const fim = new Date(data_fim);

    const conflito = reservas.find(reserva => 
        reserva.sala === sala && 
        reserva.status !== 'cancelada' &&
        (
            (inicio >= new Date(reserva.data_reserva) && inicio < new Date(reserva.data_fim)) ||
            (fim > new Date(reserva.data_reserva) && fim <= new Date(reserva.data_fim)) ||
            (inicio <= new Date(reserva.data_reserva) && fim >= new Date(reserva.data_fim))
        )
    );

    if (conflito) {
        return res.status(400).json({
            success: false,
            error: `Sala já reservada para este horário por ${conflito.professor_nome}`
        });
    }

    next();
};

// =============================================
// ROTAS DE RESERVA DE SALAS
// =============================================

/**
 * @route   GET /api/pedagogia/salas
 * @desc    Listar salas disponíveis
 * @access  Private
 */
router.get('/salas',
    authenticateToken,
    requireActiveUser,
    (req, res) => {
        try {
            console.log('🏫 Listando salas disponíveis para:', req.user.nome);

            res.json({
                success: true,
                data: salasDisponiveis
            });

        } catch (error) {
            console.error('💥 Erro ao listar salas:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao listar salas'
            });
        }
    }
);

/**
 * @route   GET /api/pedagogia/reservas
 * @desc    Listar reservas do professor
 * @access  Private (Professores)
 */
router.get('/reservas',
    authenticateToken,
    requireProfessor,
    requireActiveUser,
    (req, res) => {
        try {
            console.log('📅 Buscando reservas do professor:', req.user.nome);

            const minhasReservas = reservas.filter(r => r.id_professor === req.user.id);
            
            // Ordenar por data (mais recentes primeiro)
            minhasReservas.sort((a, b) => new Date(b.data_reserva) - new Date(a.data_reserva));

            console.log(`✅ Retornando ${minhasReservas.length} reservas para ${req.user.nome}`);

            res.json({
                success: true,
                data: minhasReservas,
                meta: {
                    total: minhasReservas.length,
                    confirmadas: minhasReservas.filter(r => r.status === 'confirmada').length,
                    pendentes: minhasReservas.filter(r => r.status === 'pendente').length,
                    canceladas: minhasReservas.filter(r => r.status === 'cancelada').length
                }
            });

        } catch (error) {
            console.error('💥 Erro ao buscar reservas:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao buscar reservas'
            });
        }
    }
);

/**
 * @route   POST /api/pedagogia/reservas
 * @desc    Criar nova reserva de sala
 * @access  Private (Professores)
 */
router.post('/reservas',
    authenticateToken,
    requireProfessor,
    requireActiveUser,
    validateReservaData,
    checkConflitoReserva,
    (req, res) => {
        try {
            const { sala, data_reserva, data_fim, finalidade } = req.body;
            
            console.log('📝 Criando nova reserva:', { 
                professor: req.user.nome, 
                sala, 
                data_reserva 
            });

            // Criar nova reserva
            const novaReserva = {
                id: reservas.length + 1,
                id_professor: req.user.id,
                professor_nome: req.user.nome,
                sala: sala,
                data_reserva: data_reserva,
                data_fim: data_fim,
                finalidade: finalidade.trim(),
                status: 'pendente',
                criado_em: new Date().toISOString()
            };

            reservas.push(novaReserva);
            
            console.log(`✅ Reserva criada com sucesso: ${novaReserva.id} - ${novaReserva.sala}`);

            res.status(201).json({
                success: true,
                data: {
                    message: 'Reserva solicitada com sucesso! Aguarde confirmação.',
                    reserva: novaReserva
                }
            });

        } catch (error) {
            console.error('💥 Erro ao criar reserva:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao criar reserva'
            });
        }
    }
);

/**
 * @route   DELETE /api/pedagogia/reservas/:id
 * @desc    Cancelar reserva
 * @access  Private (Professores)
 */
router.delete('/reservas/:id',
    authenticateToken,
    requireProfessor,
    requireActiveUser,
    (req, res) => {
        try {
            const reservaId = parseInt(req.params.id);
            const reserva = reservas.find(r => r.id === reservaId);

            if (!reserva) {
                return res.status(404).json({
                    success: false,
                    error: 'Reserva não encontrada'
                });
            }

            // Verificar se a reserva pertence ao professor
            if (reserva.id_professor !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    error: 'Acesso negado. Você só pode cancelar suas próprias reservas.'
                });
            }

            // Verificar se pode ser cancelada (apenas pendente ou confirmada)
            if (reserva.status === 'cancelada') {
                return res.status(400).json({
                    success: false,
                    error: 'Esta reserva já está cancelada'
                });
            }

            // Verificar se a reserva já começou
            if (new Date(reserva.data_reserva) <= new Date()) {
                return res.status(400).json({
                    success: false,
                    error: 'Não é possível cancelar uma reserva que já começou'
                });
            }

            // Cancelar reserva
            reserva.status = 'cancelada';
            reserva.cancelado_em = new Date().toISOString();

            console.log(`❌ Reserva ${reserva.id} cancelada por ${req.user.nome}`);

            res.json({
                success: true,
                data: {
                    message: 'Reserva cancelada com sucesso!'
                }
            });

        } catch (error) {
            console.error('💥 Erro ao cancelar reserva:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao cancelar reserva'
            });
        }
    }
);

// =============================================
// ROTAS DE VOUCHER DE INTERNET
// =============================================

/**
 * Gerar código de voucher único (10 dígitos)
 */
const gerarCodigoVoucher = () => {
    return Math.random().toString().substring(2, 12);
};

/**
 * @route   GET /api/pedagogia/vouchers
 * @desc    Listar vouchers do professor
 * @access  Private (Professores)
 */
router.get('/vouchers',
    authenticateToken,
    requireProfessor,
    requireActiveUser,
    (req, res) => {
        try {
            console.log('🎫 Buscando vouchers do professor:', req.user.nome);

            const meusVouchers = vouchers.filter(v => v.id_professor === req.user.id);
            
            // Ordenar por data (mais recentes primeiro)
            meusVouchers.sort((a, b) => new Date(b.data_criacao) - new Date(a.data_criacao));

            console.log(`✅ Retornando ${meusVouchers.length} vouchers para ${req.user.nome}`);

            res.json({
                success: true,
                data: meusVouchers,
                meta: {
                    total: meusVouchers.length,
                    ativos: meusVouchers.filter(v => v.ativo && !v.utilizado).length,
                    utilizados: meusVouchers.filter(v => v.utilizado).length,
                    expirados: meusVouchers.filter(v => new Date(v.data_expiracao) < new Date()).length
                }
            });

        } catch (error) {
            console.error('💥 Erro ao buscar vouchers:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao buscar vouchers'
            });
        }
    }
);

/**
 * @route   POST /api/pedagogia/vouchers/gerar
 * @desc    Gerar novo voucher de internet
 * @access  Private (Professores)
 */
router.post('/vouchers/gerar',
    authenticateToken,
    requireProfessor,
    requireActiveUser,
    (req, res) => {
        try {
            console.log('🎫 Gerando novo voucher para:', req.user.nome);

            // Verificar limite de vouchers ativos (máximo 3)
            const vouchersAtivos = vouchers.filter(v => 
                v.id_professor === req.user.id && 
                v.ativo && 
                !v.utilizado &&
                new Date(v.data_expiracao) > new Date()
            );

            if (vouchersAtivos.length >= 3) {
                return res.status(400).json({
                    success: false,
                    error: 'Limite máximo de 3 vouchers ativos atingido'
                });
            }

            // Gerar código único
            let codigo;
            let tentativas = 0;
            do {
                codigo = gerarCodigoVoucher();
                tentativas++;
            } while (vouchers.some(v => v.codigo === codigo) && tentativas < 10);

            if (tentativas >= 10) {
                throw new Error('Não foi possível gerar um código único');
            }

            // Criar novo voucher (validade de 24 horas)
            const dataExpiracao = new Date(Date.now() + 24 * 60 * 60 * 1000);
            
            const novoVoucher = {
                id: vouchers.length + 1,
                codigo: codigo,
                id_professor: req.user.id,
                professor_nome: req.user.nome,
                data_criacao: new Date().toISOString(),
                data_expiracao: dataExpiracao.toISOString(),
                utilizado: false,
                ativo: true
            };

            vouchers.push(novoVoucher);
            
            console.log(`✅ Voucher gerado com sucesso: ${novoVoucher.codigo} para ${req.user.nome}`);

            res.status(201).json({
                success: true,
                data: {
                    message: 'Voucher gerado com sucesso! Válido por 24 horas.',
                    voucher: novoVoucher
                }
            });

        } catch (error) {
            console.error('💥 Erro ao gerar voucher:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao gerar voucher'
            });
        }
    }
);

/**
 * @route   POST /api/pedagogia/vouchers/validar
 * @desc    Validar voucher (para uso em sistema de internet)
 * @access  Public (para integração com sistema de rede)
 */
router.post('/vouchers/validar',
    (req, res) => {
        try {
            const { codigo } = req.body;

            if (!codigo || codigo.length !== 10) {
                return res.status(400).json({
                    success: false,
                    error: 'Código de voucher inválido'
                });
            }

            const voucher = vouchers.find(v => 
                v.codigo === codigo && 
                v.ativo && 
                !v.utilizado
            );

            if (!voucher) {
                return res.status(404).json({
                    success: false,
                    error: 'Voucher não encontrado ou já utilizado'
                });
            }

            // Verificar se não expirou
            if (new Date(voucher.data_expiracao) < new Date()) {
                voucher.ativo = false;
                return res.status(400).json({
                    success: false,
                    error: 'Voucher expirado'
                });
            }

            // Marcar como utilizado
            voucher.utilizado = true;
            voucher.data_utilizacao = new Date().toISOString();

            console.log(`✅ Voucher ${codigo} validado e utilizado`);

            res.json({
                success: true,
                data: {
                    message: 'Voucher válido! Acesso à internet liberado.',
                    valido: true,
                    professor: voucher.professor_nome
                }
            });

        } catch (error) {
            console.error('💥 Erro ao validar voucher:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao validar voucher'
            });
        }
    }
);

/**
 * @route   DELETE /api/pedagogia/vouchers/:id
 * @desc    Revogar voucher
 * @access  Private (Professores)
 */
router.delete('/vouchers/:id',
    authenticateToken,
    requireProfessor,
    requireActiveUser,
    (req, res) => {
        try {
            const voucherId = parseInt(req.params.id);
            const voucher = vouchers.find(v => v.id === voucherId);

            if (!voucher) {
                return res.status(404).json({
                    success: false,
                    error: 'Voucher não encontrado'
                });
            }

            // Verificar se o voucher pertence ao professor
            if (voucher.id_professor !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    error: 'Acesso negado. Você só pode revogar seus próprios vouchers.'
                });
            }

            // Verificar se já foi utilizado
            if (voucher.utilizado) {
                return res.status(400).json({
                    success: false,
                    error: 'Não é possível revogar um voucher já utilizado'
                });
            }

            // Revogar voucher
            voucher.ativo = false;
            voucher.revogado_em = new Date().toISOString();

            console.log(`❌ Voucher ${voucher.codigo} revogado por ${req.user.nome}`);

            res.json({
                success: true,
                data: {
                    message: 'Voucher revogado com sucesso!'
                }
            });

        } catch (error) {
            console.error('💥 Erro ao revogar voucher:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao revogar voucher'
            });
        }
    }
);

// =============================================
// ROTAS DE RELATÓRIOS E ESTATÍSTICAS
// =============================================

/**
 * @route   GET /api/pedagogia/estatisticas
 * @desc    Obter estatísticas de uso
 * @access  Private (Professores)
 */
router.get('/estatisticas',
    authenticateToken,
    requireProfessor,
    requireActiveUser,
    (req, res) => {
        try {
            const minhasReservas = reservas.filter(r => r.id_professor === req.user.id);
            const meusVouchers = vouchers.filter(v => v.id_professor === req.user.id);

            const estatisticas = {
                reservas: {
                    total: minhasReservas.length,
                    confirmadas: minhasReservas.filter(r => r.status === 'confirmada').length,
                    pendentes: minhasReservas.filter(r => r.status === 'pendente').length,
                    canceladas: minhasReservas.filter(r => r.status === 'cancelada').length,
                    sala_mais_utilizada: minhasReservas.length > 0 ? 
                        Object.entries(
                            minhasReservas.reduce((acc, r) => {
                                acc[r.sala] = (acc[r.sala] || 0) + 1;
                                return acc;
                            }, {})
                        ).sort(([,a], [,b]) => b - a)[0][0] : 'Nenhuma'
                },
                vouchers: {
                    total: meusVouchers.length,
                    ativos: meusVouchers.filter(v => v.ativo && !v.utilizado).length,
                    utilizados: meusVouchers.filter(v => v.utilizado).length,
                    expirados: meusVouchers.filter(v => new Date(v.data_expiracao) < new Date()).length,
                    taxa_utilizacao: meusVouchers.length > 0 ? 
                        (meusVouchers.filter(v => v.utilizado).length / meusVouchers.length * 100).toFixed(1) + '%' : '0%'
                }
            };

            console.log(`📊 Estatísticas de pedagogia geradas para ${req.user.nome}`);

            res.json({
                success: true,
                data: estatisticas
            });

        } catch (error) {
            console.error('💥 Erro ao gerar estatísticas:', error);
            res.status(500).json({
                success: false,
                error: 'Erro interno ao gerar estatísticas'
            });
        }
    }
);

export default router;