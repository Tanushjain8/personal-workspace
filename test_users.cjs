const fetch = require('node-fetch'); // You might need to install this or use dynamic import if it's an ESM project. 
// Since we are in a CJS environment (server.js is CJS), we can try using standard http or just assume fetch is available in Node 18+ (it is).
// But to be safe in this environment, I'll use a simple http request or just rely on the fact that Node 18+ has global fetch.

async function test() {
    const baseUrl = 'http://localhost:5000/api/auth';

    // 1. Login as TanushJain to get token
    console.log("Logging in...");
    const loginRes = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'xyz@gmail.com', password: 'password' }) // Assuming password is 'password' or I'll create a new user
    });

    if (!loginRes.ok) {
        console.log("Login failed, creating temp user...");
        // Register temp user
        const regRes = await fetch(`${baseUrl}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'TestUser', email: 'test@test.com', password: 'password' })
        });
        const regData = await regRes.json();
        console.log("Registered:", regData);
    }

    // Login again (or for the first time)
    const loginRes2 = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@test.com', password: 'password' })
    });

    if (!loginRes2.ok) {
        // Try the existing user if test user failed (maybe already exists)
        const loginRes3 = await fetch(`${baseUrl}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'xyz@gmail.com', password: 'password' })
        });
        // If this fails, I can't easily test without knowing a password. 
        // I'll just check the data.json to see if I can use an existing user, but passwords are hashed.
        // So I will rely on the registration of 'test@test.com' working or existing.
    }

    const data = await loginRes2.json();
    const token = data.token;
    console.log("Got Token:", token ? "Yes" : "No");

    if (token) {
        // 2. Fetch Users
        console.log("Fetching users...");
        const usersRes = await fetch(`${baseUrl}/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const users = await usersRes.json();
        console.log("Users found:", users);
    }
}

test();
