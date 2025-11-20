// ... código anterior ...

// Importar rotas
import pedagogiaRoutes from './routes/pedagogia.js';

// ... outras importações ...

// =============================================
// REGISTRO DE ROTAS
// =============================================

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/atividades', atividadesRoutes);
app.use('/api/trabalhos', trabalhosRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/pedagogia', pedagogiaRoutes); // ✅ NOVA ROTA ADICIONADA

// ... resto do código ...