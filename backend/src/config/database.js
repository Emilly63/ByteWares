import mysql from 'mysql2/promise';

export const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '1-8-200r8',
  database: 'sistema_atividades'
};

export const createConnection = () => mysql.createConnection(dbConfig);