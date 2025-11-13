import { poolPromise } from '../dbConfig.js';
import sql from 'mssql';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

/* ---------------- Register Controller ---------------- */
export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body || {};

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'username, email and password are required' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert into DB using parameterized query
        const pool = await poolPromise;
        const result = await pool.request()
            .input('username', sql.VarChar(100), username)
            .input('email', sql.VarChar(255), email)
            .input('password', sql.VarChar(500), hashedPassword)
            .query(`
                INSERT INTO Users (username, email, password)
                VALUES (@username, @email, @password);
                SELECT SCOPE_IDENTITY() AS id;
            `);

        const insertedId = result.recordset?.[0]?.id || null;
        return res.status(201).json({ message: 'User registered', id: insertedId });
    } catch (err) {
        console.error('registerUser error:', err);
        return res.status(500).json({ message: 'Internal server error', error: err.message });
    }
};


/* ---------------- Login Controller ---------------- */

const JWT_SECRET = 'yourSuperSecretKey'; // replace with process.env.JWT_SECRET later

export const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Please enter Username & Password' });
        }

        // Get DB connection
        const pool = await poolPromise;
        const result = await pool.request()
            .input('username', sql.VarChar(100), username)
            .query('SELECT username, password FROM Users WHERE username = @username');

        const user = result.recordset[0];
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Compare entered password with stored hash
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid password' });
        }
        // Success response


        // Generate JWT Token (expires in 2 hours)
        const token = jwt.sign(
            { id: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '2h' }
        );

        // Send token in response
        res.status(200).json({
            message: "Login successful",
            user: {
                id: user.id,
                username: user.username
            },
            token
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

