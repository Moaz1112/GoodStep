const { db } = require('../db');
const { isRequired } = require('../utils/validation');

const createDonation = async (req, res) => {
    const userId = req.user.id;

    const {
        amount,
        cause,
        payment_method,
        address,
        phone
    } = req.body || {};

    if (!amount || !isRequired(cause) ||
        !isRequired(payment_method) ||
        !isRequired(address) || !isRequired(phone)) {
        return res.status(400).json({
            message: "Please provide all required fields"
        });
    }

    if (!Number.isFinite(amount) || amount <= 0 || amount > 99999999.99) {
        return res.status(400).json({
            message: "Invalid donation amount"
        });
    }

    if (cause !== 'Food Support' &&
        cause !== 'Community Support' &&
        cause !== 'General Donation') {
        return res.status(400).json({
            message: "Invalid donation cause"
        });
    }

    if (payment_method !== 'Cash' && payment_method !== 'Card') {
        return res.status(400).json({
            message: "Invalid payment method"
        });
    }

    if (address.trim().length < 10) {
        return res.status(400).json({
            message: "Please enter a detailed collection address"
        });
    }

    const phoneNumber = phone.trim();

    if (phoneNumber.length !== 11 ||
        phoneNumber[0] !== '0' ||
        phoneNumber[1] !== '1') {
        return res.status(400).json({
            message: "Please enter a valid Egyptian phone number"
        });
    }

    for (let i = 0; i < phoneNumber.length; i++) {
        if (phoneNumber[i] < '0' || phoneNumber[i] > '9') {
            return res.status(400).json({
                message: "Phone number must contain numbers only"
            });
        }
    }

    try {
        const query = `
            INSERT INTO DONATIONS
            (USER_ID, AMOUNT, CAUSE, PAYMENT_METHOD, ADDRESS, PHONE, STATUS)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(query, [
            userId,
            amount,
            cause.trim(),
            payment_method,
            address.trim(),
            phoneNumber,
            'Pending'
        ]);

        return res.status(201).json({
            message: "Donation created successfully",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const retrieveMyDonations = async (req, res) => {
    const userId = req.user.id;

    try {
        const query = `
            SELECT * FROM DONATIONS
            WHERE USER_ID = ?
        `;

        const [donations] = await db.query(query, [userId]);

        return res.status(200).json({
            status: "success",
            results: donations.length,
            data: donations
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const retrieveAllDonations = async (req, res) => {
    try {
        const query = `
            SELECT d.*, u.USERNAME, u.EMAIL
            FROM DONATIONS AS d
            INNER JOIN USERS AS u
                ON d.USER_ID = u.ID
        `;

        const [donations] = await db.query(query);

        return res.status(200).json({
            status: "success",
            results: donations.length,
            data: donations
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const updateDonation = async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid donation ID"
        });
    }

    if (status !== 'Completed' && status !== 'Cancelled') {
        return res.status(400).json({
            message: "Invalid donation status"
        });
    }

    try {
        const query = `
            UPDATE DONATIONS SET STATUS = ?
            WHERE ID = ? AND STATUS = 'Pending'
        `;

        const [result] = await db.query(query, [status, id]);

        if (result.affectedRows === 0) {
            return res.status(409).json({
                message: "Donation cannot be updated"
            });
        }

        return res.status(200).json({
            message: "Donation updated successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    createDonation,
    retrieveMyDonations,
    retrieveAllDonations,
    updateDonation
};