const bcrypt = require('bcrypt');
const { db } = require('../db');
const signToken = require('../utils/signToken');

const {
    isRequired,
    isValidEmail,
    isValidPassword
} = require('../utils/validation');

const registerUser = async (req, res) => {
    const { username, email, password } = req.body || {};

    if (!isRequired(username) || !isRequired(email) || !isRequired(password)) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    if (!isValidEmail(email)) {
        return res.status(400).json({
            message: 'Invalid email'
        });
    }

    if (!isValidPassword(password)) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters'
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 12);

        const query = `
            INSERT INTO USERS (USERNAME, EMAIL, PASSWORD, ROLE)
            VALUES (?, ?, ?, ?)
        `;

        await db.query(query, [
            username.trim(),
            email.trim(),
            hashedPassword,
            'user'
        ]);

        return res.status(201).json({
            message: 'User registered successfully'
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        return res.status(500).json({
            message: 'Registration error'
        });
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body || {};

    if (!isRequired(email) || !isRequired(password)) {
        return res.status(400).json({
            message: 'Please provide email and password'
        });
    }

    const query = `
        SELECT * FROM USERS WHERE EMAIL = ?
    `;

    try {
        const [users] = await db.query(query, [
            email.trim()
        ]);

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        const isMatch = await bcrypt.compare(
            password,
            user.PASSWORD
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = signToken(user.ID, user.ROLE);

        res.cookie('authToken', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000
        });

        return res.status(200).json({
            message: 'User logged in successfully',
            user: {
                id: user.ID,
                username: user.USERNAME,
                email: user.EMAIL,
                role: user.ROLE
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Login error'
        });
    }
};

const logoutUser = (req, res) => {
    res.clearCookie('authToken', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax'
    });

    return res.status(200).json({
        message: 'User logged out successfully'
    });
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser
};