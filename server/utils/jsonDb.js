const fs = require('fs');
const path = require('path');

// Use an absolute path or a path relative to the server directory
const DB_FILE = path.join(__dirname, '../data.json');

// Initialize DB file if not exists
if (!fs.existsSync(DB_FILE)) {
    const initialData = {
        users: [],
        todos: [],
        stocks: [],
        messages: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}

const readDb = () => {
    try {
        if (!fs.existsSync(DB_FILE)) {
            return { users: [], todos: [], stocks: [], messages: [] };
        }
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading DB:", err);
        return { users: [], todos: [], stocks: [], messages: [] };
    }
};

const writeDb = (data) => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error writing DB:", err);
    }
};

module.exports = { readDb, writeDb };
