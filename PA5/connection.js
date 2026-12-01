const mysql = require('mysql2/promise');
const pool = mysql.createPool({      
    host: "yourhost.example.com",      
    user: "your_username",  
    password: "your_password",      
    database: "your_database",      
    waitForConnections: true,      
    connectionLimit: 3,      
    maxIdle: 10,  
    idleTimeout: 60000,      
    queueLimit: 0
});  


async function query(sql, params) {      
    const [results] = await pool.execute(sql, params);      
    return results;
}
module.exports = {query};  
