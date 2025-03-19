const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'suhanipatel24',
    database: 'twitter'
});

connection.connect(() => {
    console.log('Database Connected Successfully!');
})

module.exports = connection;