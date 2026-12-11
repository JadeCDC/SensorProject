import mysql from "mysql2/promise";
import "dotenv/config";
console.log("DB_HOST is:", process.env.DB_HOST ? "set (" + process.env.DB_HOST + ")" : "MISSING");
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 1,
    maxIdle: 1,
    idleTimeout: 20000,
    enableKeepAlive: true,
});


async function query(sql, params) {
    const [results] = await pool.execute(sql, params);
    return results;
}
export default { query };
