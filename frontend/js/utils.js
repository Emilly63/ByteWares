// js/utils.js - ATUALIZE a configuração da API

const API_BASE = 'http://localhost:3000/api';
let currentUser = null;
let token = localStorage.getItem('token');
let isDarkMode = localStorage.getItem('darkMode') === 'true';

// =============================================
// UTILITÁRIOS DE API - CORRIGIDOS
// =============================================

const APIUtils = {
    // Request base CORRIGIDO
    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const config = {
            headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
            
            const response = await fetch(url, config);
            
            // Verificar se a resposta é JSON
            const contentType = response.headers.get('content-type');
            let data;

            if (contentType && contentType.includes('application/json')) {
                data = await response.json();
            } else {
                const text = await response.text();
                console.log('📨 Resposta não-JSON:', text.substring(0, 200));
                
                // Se não for JSON, criar uma resposta padrão
                if (response.ok) {
                    data = { success: true, message: text };
                } else {
                    throw new Error(`HTTP ${response.status}: ${text}`);
                }
            }

            console.log(`📨 API Response:`, data);

            if (!response.ok) {
                throw new Error(data.error || data.message || `HTTP ${response.status}`);
            }

            return data;

        } catch (error) {
            console.error(`💥 API Error (${endpoint}):`, error);
            
            // Disparar evento de erro
            document.dispatchEvent(new CustomEvent('apiError', { 
                detail: { endpoint, error: error.message } 
            }));

            throw error;
        }
    },

    // Métodos HTTP
    async get(endpoint) {
        return this.request(endpoint);
    },

    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    async delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    },

    // Teste de conexão CORRIGIDO
    async testConnection() {
        try {
            const response = await fetch(`${API_BASE.replace('/api', '')}/health`, { 
                method: 'GET',
                timeout: 5000
            });
            return response.ok;
        } catch (error) {
            console.log('🌐 API offline, usando modo desenvolvimento');
            return false;
        }
    },

    // Upload de arquivos
    async upload(endpoint, formData) {
        const url = `${API_BASE}${endpoint}`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': token ? `Bearer ${token}` : ''
            },
            body: formData
        });

        return response.json();
    }
};