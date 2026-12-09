const { db } = require('../db');

const {
    isRequired,
    isValidEmail
} = require('../utils/validation');

const retrieveUser = async (req, res) => {
    const id = req.user.id;

    const query = `
        SELECT ID, USERNAME, EMAIL, ROLE
        FROM USERS WHERE ID = ?
    `;

    try {
        const [users] = await db.query(query, [id]);

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            status: "success",
            data: users[0]
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const updateUser = async (req, res) => {
    const id = req.user.id;
    const { username, email } = req.body || {};

    if (!isRequired(username) || !isRequired(email)) {
        return res.status(400).json({
            message: "Please provide all required fields"
        });
    }

    if (!isValidEmail(email)) {
        return res.status(400).json({
            message: "Invalid email"
        });
    }

    const query = `
        UPDATE USERS
        SET USERNAME = ?, EMAIL = ?
        WHERE ID = ?
    `;

    try {
        const [result] = await db.query(query, [
            username.trim(),
            email.trim(),
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User updated successfully"
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    retrieveUser,
    updateUser
};