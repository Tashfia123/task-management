// MongoDB initialization script
db = db.getSiblingDB('mern_task_manager');

// Create collections
db.createCollection('users');
db.createCollection('tasks');
db.createCollection('auditlogs');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
db.tasks.createIndex({ "user": 1 });
db.tasks.createIndex({ "completed": 1 });
db.auditlogs.createIndex({ "userId": 1 });
db.auditlogs.createIndex({ "timestamp": 1 });
db.auditlogs.createIndex({ "action": 1 });

print('Database initialized successfully!');
