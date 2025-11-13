// Export a named poolPromise for use across the app and keep a config export
import sql from 'mssql';
import dotenv from 'dotenv';
dotenv.config();

const isLocal = process.env.ENV === 'local';

export const sqlConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER || process.env.LOCAL_DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: !isLocal,
        trustServerCertificate: isLocal
    }
};

// create and export a shared connection pool promise
export const poolPromise = new sql.ConnectionPool(sqlConfig)
    .connect()
    .then(pool => {
        console.log('✅ Connected to SQL Server');
        return pool;
    })
    .catch(err => {
        console.error('❌ DB Connection Failed:', err);
        throw err;
    });



// default export kept for backward compatibility
export default sqlConfig;
