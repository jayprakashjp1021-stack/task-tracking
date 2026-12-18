const { db, dbPath } = require('./db');
const users = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
const tasks = db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n;
console.log('Database initialised successfully');
console.log('  file  :', require('path').relative(process.cwd(), dbPath));
console.log('  tables: users, tasks');
console.log(`  rows  : users=${users}, tasks=${tasks}`);
