import React, { useState, useEffect } from 'react';
import { 
    Box, 
    Typography, 
    Grid, 
    Card, 
    CardContent, 
    Button, 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions,
    TextField,
    MenuItem,
    Alert,
    Snackbar,
    Chip,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Paper,
    Divider
} from '@mui/material';
import { 
    Room, 
    Wifi, 
    Add, 
    Delete, 
    ContentCopy,
    Schedule,
    CheckCircle,
    Pending
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Pedagogia = () => {
    const { user } = useAuth();
    const [reservas, setReservas] = useState([]);
    const [vouchers, setVouchers] = useState([]);
    const [salas, setSalas] = useState([]);
    const [openReserva, setOpenReserva] = useState(false);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ open: false, message: '', severity: 'success' });
    const [estatisticas, setEstatisticas] = useState(null);

    // Form data
    const [reservaData, setReservaData] = useState({
        sala: '',
        data_reserva: '',
        data_fim: '',
        finalidade: ''
    });

    useEffect(() => {
        if (user?.tipo === 'professor') {
            carregarDados();
        }
    }, [user]);

    const carregarDados = async () => {
        try {
            setLoading(true);
            const [reservasRes, vouchersRes, salasRes, statsRes] = await Promise.all([
                api.get('/pedagogia/reservas'),
                api.get('/pedagogia/vouchers'),
                api.get('/pedagogia/salas'),
                api.get('/pedagogia/estatisticas')
            ]);

            setReservas(reservasRes.data.data || []);
            setVouchers(vouchersRes.data.data || []);
            setSalas(salasRes.data.data || []);
            setEstatisticas(statsRes.data.data);
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            showAlert('Erro ao carregar dados da pedagogia', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showAlert = (message, severity = 'success') => {
        setAlert({ open: true, message, severity });
    };

    const handleCloseAlert = () => {
        setAlert({ ...alert, open: false });
    };

    const handleOpenReserva = () => {
        setOpenReserva(true);
    };

    const handleCloseReserva = () => {
        setOpenReserva(false);
        setReservaData({
            sala: '',
            data_reserva: '',
            data_fim: '',
            finalidade: ''
        });
    };

    const handleReservaChange = (field, value) => {
        setReservaData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const submitReserva = async () => {
        try {
            setLoading(true);
            const response = await api.post('/pedagogia/reservas', reservaData);
            showAlert('Reserva solicitada com sucesso!');
            handleCloseReserva();
            carregarDados();
        } catch (error) {
            console.error('Erro ao criar reserva:', error);
            showAlert(error.response?.data?.error || 'Erro ao criar reserva', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cancelarReserva = async (id) => {
        try {
            await api.delete(`/pedagogia/reservas/${id}`);
            showAlert('Reserva cancelada com sucesso!');
            carregarDados();
        } catch (error) {
            console.error('Erro ao cancelar reserva:', error);
            showAlert(error.response?.data?.error || 'Erro ao cancelar reserva', 'error');
        }
    };

    const gerarVoucher = async () => {
        try {
            const response = await api.post('/pedagogia/vouchers/gerar');
            showAlert('Voucher gerado com sucesso! Válido por 24 horas.');
            carregarDados();
        } catch (error) {
            console.error('Erro ao gerar voucher:', error);
            showAlert(error.response?.data?.error || 'Erro ao gerar voucher', 'error');
        }
    };

    const copiarCodigo = (codigo) => {
        navigator.clipboard.writeText(codigo);
        showAlert('Código copiado para a área de transferência!');
    };

    const revogarVoucher = async (id) => {
        try {
            await api.delete(`/pedagogia/vouchers/${id}`);
            showAlert('Voucher revogado com sucesso!');
            carregarDados();
        } catch (error) {
            console.error('Erro ao revogar voucher:', error);
            showAlert(error.response?.data?.error || 'Erro ao revogar voucher', 'error');
        }
    };

    const formatarData = (dataString) => {
        return new Date(dataString).toLocaleString('pt-BR');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmada': return 'success';
            case 'pendente': return 'warning';
            case 'cancelada': return 'error';
            default: return 'default';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'confirmada': return <CheckCircle color="success" />;
            case 'pendente': return <Pending color="warning" />;
            default: return <Schedule color="action" />;
        }
    };

    if (user?.tipo !== 'professor') {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error">
                    Acesso restrito a professores.
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                🎓 Pedagogia - Recursos Acadêmicos
            </Typography>

            {/* Estatísticas */}
            {estatisticas && (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    <Room sx={{ mr: 1 }} />
                                    Reservas de Sala
                                </Typography>
                                <Grid container spacing={1}>
                                    <Grid item xs={6}>
                                        <Typography variant="body2">Total: {estatisticas.reservas.total}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="body2" color="success.main">
                                            Confirmadas: {estatisticas.reservas.confirmadas}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="body2" color="warning.main">
                                            Pendentes: {estatisticas.reservas.pendentes}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="body2">
                                            Sala mais usada: {estatisticas.reservas.sala_mais_utilizada}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    <Wifi sx={{ mr: 1 }} />
                                    Vouchers de Internet
                                </Typography>
                                <Grid container spacing={1}>
                                    <Grid item xs={6}>
                                        <Typography variant="body2">Total: {estatisticas.vouchers.total}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="body2" color="success.main">
                                            Ativos: {estatisticas.vouchers.ativos}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="body2">
                                            Utilizados: {estatisticas.vouchers.utilizados}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="body2">
                                            Taxa: {estatisticas.vouchers.taxa_utilizacao}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            <Grid container spacing={3}>
                {/* Reservas de Sala */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h5">
                                <Room sx={{ mr: 1 }} />
                                Reservas de Sala
                            </Typography>
                            <Button 
                                variant="contained" 
                                startIcon={<Add />}
                                onClick={handleOpenReserva}
                            >
                                Nova Reserva
                            </Button>
                        </Box>

                        <List>
                            {reservas.map((reserva) => (
                                <ListItem key={reserva.id} divider>
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                {reserva.sala}
                                                <Chip 
                                                    label={reserva.status} 
                                                    size="small"
                                                    color={getStatusColor(reserva.status)}
                                                    icon={getStatusIcon(reserva.status)}
                                                />
                                            </Box>
                                        }
                                        secondary={
                                            <>
                                                <Typography variant="body2">
                                                    {formatarData(reserva.data_reserva)} - {formatarData(reserva.data_fim)}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {reserva.finalidade}
                                                </Typography>
                                            </>
                                        }
                                    />
                                    <ListItemSecondaryAction>
                                        {reserva.status !== 'cancelada' && new Date(reserva.data_reserva) > new Date() && (
                                            <IconButton 
                                                edge="end" 
                                                color="error"
                                                onClick={() => cancelarReserva(reserva.id)}
                                            >
                                                <Delete />
                                            </IconButton>
                                        )}
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                            {reservas.length === 0 && (
                                <ListItem>
                                    <ListItemText 
                                        primary="Nenhuma reserva encontrada"
                                        secondary="Clique em 'Nova Reserva' para criar sua primeira reserva"
                                    />
                                </ListItem>
                            )}
                        </List>
                    </Paper>
                </Grid>

                {/* Vouchers de Internet */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h5">
                                <Wifi sx={{ mr: 1 }} />
                                Vouchers de Internet
                            </Typography>
                            <Button 
                                variant="contained" 
                                startIcon={<Add />}
                                onClick={gerarVoucher}
                                disabled={vouchers.filter(v => v.ativo && !v.utilizado).length >= 3}
                            >
                                Gerar Voucher
                            </Button>
                        </Box>

                        <List>
                            {vouchers.map((voucher) => (
                                <ListItem key={voucher.id} divider>
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant="h6" fontFamily="monospace">
                                                    {voucher.codigo}
                                                </Typography>
                                                <Chip 
                                                    label={voucher.utilizado ? 'Utilizado' : new Date(voucher.data_expiracao) < new Date() ? 'Expirado' : 'Ativo'}
                                                    size="small"
                                                    color={voucher.utilizado ? 'default' : new Date(voucher.data_expiracao) < new Date() ? 'error' : 'success'}
                                                />
                                            </Box>
                                        }
                                        secondary={
                                            <>
                                                <Typography variant="body2">
                                                    Criado: {formatarData(voucher.data_criacao)}
                                                </Typography>
                                                <Typography variant="body2">
                                                    Expira: {formatarData(voucher.data_expiracao)}
                                                </Typography>
                                            </>
                                        }
                                    />
                                    <ListItemSecondaryAction>
                                        {!voucher.utilizado && voucher.ativo && (
                                            <Box>
                                                <IconButton 
                                                    edge="end" 
                                                    color="primary"
                                                    onClick={() => copiarCodigo(voucher.codigo)}
                                                    sx={{ mr: 1 }}
                                                >
                                                    <ContentCopy />
                                                </IconButton>
                                                <IconButton 
                                                    edge="end" 
                                                    color="error"
                                                    onClick={() => revogarVoucher(voucher.id)}
                                                >
                                                    <Delete />
                                                </IconButton>
                                            </Box>
                                        )}
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                            {vouchers.length === 0 && (
                                <ListItem>
                                    <ListItemText 
                                        primary="Nenhum voucher encontrado"
                                        secondary="Clique em 'Gerar Voucher' para criar seu primeiro voucher de internet"
                                    />
                                </ListItem>
                            )}
                        </List>

                        <Alert severity="info" sx={{ mt: 2 }}>
                            <strong>Limite:</strong> Máximo de 3 vouchers ativos simultaneamente. 
                            Cada voucher é válido por 24 horas.
                        </Alert>
                    </Paper>
                </Grid>
            </Grid>

            {/* Dialog Nova Reserva */}
            <Dialog open={openReserva} onClose={handleCloseReserva} maxWidth="md" fullWidth>
                <DialogTitle>Nova Reserva de Sala</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                label="Sala"
                                value={reservaData.sala}
                                onChange={(e) => handleReservaChange('sala', e.target.value)}
                            >
                                {salas.map((sala) => (
                                    <MenuItem key={sala} value={sala}>
                                        {sala}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Data e Hora de Início"
                                type="datetime-local"
                                value={reservaData.data_reserva}
                                onChange={(e) => handleReservaChange('data_reserva', e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Data e Hora de Fim"
                                type="datetime-local"
                                value={reservaData.data_fim}
                                onChange={(e) => handleReservaChange('data_fim', e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Finalidade"
                                multiline
                                rows={3}
                                value={reservaData.finalidade}
                                onChange={(e) => handleReservaChange('finalidade', e.target.value)}
                                placeholder="Descreva a finalidade desta reserva..."
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseReserva}>Cancelar</Button>
                    <Button 
                        onClick={submitReserva} 
                        variant="contained"
                        disabled={!reservaData.sala || !reservaData.data_reserva || !reservaData.data_fim || !reservaData.finalidade}
                    >
                        Solicitar Reserva
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Alert */}
            <Snackbar 
                open={alert.open} 
                autoHideDuration={6000} 
                onClose={handleCloseAlert}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseAlert} severity={alert.severity}>
                    {alert.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Pedagogia;