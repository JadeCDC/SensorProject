const mysql = require('mysql2/promise');
const pool = mysql.createPool({      
    host: "student-databases.cvode4s4cwrc.us-west-2.rds.amazonaws.com",      
    user: "JADEDOMINGUEZ",  
    password: "vWBp0yWtR9QxJYTl1Xxz4BwKAmmynhm3rIf",      
    database: "JADEDOMINGUEZ",      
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
