const { db } = require('../db');

const retrieveAllActivities = async (req, res) => {
    try {
        const query = `
            SELECT a.*, COUNT(r.ID) AS RESERVED_SLOTS,
                a.CAPACITY - COUNT(r.ID) AS REMAINING_SLOTS
            FROM ACTIVITIES AS a
            LEFT JOIN RESERVATIONS AS r
                ON a.ID = r.ACTIVITY_ID
                AND r.STATUS != 'Cancelled'
            GROUP BY a.ID
        `;

        const [activities] = await db.query(query);

        return res.status(200).json({
            status: "success",
            results: activities.length,
            data: activities
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const retrieveActivityById = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid activity ID"
        });
    }

    try {
        const query = `
            SELECT a.*, COUNT(r.ID) AS RESERVED_SLOTS,
                a.CAPACITY - COUNT(r.ID) AS REMAINING_SLOTS
            FROM ACTIVITIES AS a
            LEFT JOIN RESERVATIONS AS r
                ON a.ID = r.ACTIVITY_ID
                AND r.STATUS != 'Cancelled'
            WHERE a.ID = ?
            GROUP BY a.ID
        `;

        const [activities] = await db.query(query, [id]);

        if (activities.length === 0) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        return res.status(200).json({
            data: activities[0]
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const createActivity = async (req, res) => {
    const {
        title,
        description,
        cause,
        location,
        activity_date,
        start_time,
        end_time,
        capacity
    } = req.body || {};

    if (!title || !description || !cause || !location ||
        !activity_date || !start_time || !end_time || !capacity) {
        return res.status(400).json({
            message: "Please provide all required fields"
        });
    }

    const validText = /[a-zA-Z\u0621-\u064A]/;

    if (typeof title !== "string" ||
        typeof description !== "string" ||
        typeof cause !== "string" ||
        typeof location !== "string" ||
        !validText.test(title) ||
        !validText.test(description) ||
        !validText.test(cause) ||
        !validText.test(location)) {
        return res.status(400).json({
            message: "Please enter valid activity details"
        });
    }

    const validDate = /^\d{4}-\d{2}-\d{2}$/;
    const today = new Date().toLocaleDateString("en-CA");

    if (typeof activity_date !== "string" ||
        !validDate.test(activity_date) ||
        new Date(activity_date + "T00:00:00").toLocaleDateString("en-CA") !== activity_date ||
        activity_date < today) {
        return res.status(400).json({
            message: "Please enter a valid activity date"
        });
    }

    const validTime = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

    if (typeof start_time !== "string" ||
        typeof end_time !== "string" ||
        !validTime.test(start_time) ||
        !validTime.test(end_time)) {
        return res.status(400).json({
            message: "Please enter time in HH:MM format"
        });
    }

    if (!Number.isSafeInteger(Number(capacity)) || Number(capacity) <= 0) {
        return res.status(400).json({
            message: "Invalid capacity"
        });
    }

    if (end_time <= start_time) {
        return res.status(400).json({
            message: "Invalid activity time"
        });
    }

    try {
        const query = `
            INSERT INTO ACTIVITIES
            (TITLE, DESCRIPTION, CAUSE, LOCATION,
            ACTIVITY_DATE, START_TIME, END_TIME, CAPACITY)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(query, [
            title.trim(),
            description.trim(),
            cause.trim(),
            location.trim(),
            activity_date,
            start_time,
            end_time,
            capacity
        ]);

        return res.status(201).json({
            message: "Activity created successfully",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const updateActivityById = async (req, res) => {
    const id = Number(req.params.id);

    const {
        title,
        description,
        cause,
        location,
        activity_date,
        start_time,
        end_time,
        capacity
    } = req.body || {};

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid activity ID"
        });
    }

    if (!title || !description || !cause || !location ||
        !activity_date || !start_time || !end_time || !capacity) {
        return res.status(400).json({
            message: "Please provide all required fields"
        });
    }

    const validText = /[a-zA-Z\u0621-\u064A]/;

    if (typeof title !== "string" ||
        typeof description !== "string" ||
        typeof cause !== "string" ||
        typeof location !== "string" ||
        !validText.test(title) ||
        !validText.test(description) ||
        !validText.test(cause) ||
        !validText.test(location)) {
        return res.status(400).json({
            message: "Please enter valid activity details"
        });
    }

    const validDate = /^\d{4}-\d{2}-\d{2}$/;

    if (typeof activity_date !== "string" ||
        !validDate.test(activity_date) ||
        new Date(activity_date + "T00:00:00").toLocaleDateString("en-CA") !== activity_date) {
        return res.status(400).json({
            message: "Please enter a valid activity date"
        });
    }

    const validTime = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

    if (typeof start_time !== "string" ||
        typeof end_time !== "string" ||
        !validTime.test(start_time) ||
        !validTime.test(end_time)) {
        return res.status(400).json({
            message: "Please enter time in HH:MM format"
        });
    }

    if (!Number.isSafeInteger(Number(capacity)) || Number(capacity) <= 0) {
        return res.status(400).json({
            message: "Invalid capacity"
        });
    }

    if (end_time <= start_time) {
        return res.status(400).json({
            message: "Invalid activity time"
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [activities] = await connection.query(
            "SELECT * FROM ACTIVITIES WHERE ID = ? FOR UPDATE",
            [id]
        );

        if (activities.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Activity not found"
            });
        }

        const [rows] = await connection.query(
            "SELECT COUNT(*) AS TOTAL FROM RESERVATIONS WHERE ACTIVITY_ID = ? AND STATUS != 'Cancelled'",
            [id]
        );

        if (Number(capacity) < rows[0].TOTAL) {
            await connection.rollback();

            return res.status(409).json({
                message: "Capacity cannot be less than existing reservations"
            });
        }

        const query = `
            UPDATE ACTIVITIES
            SET TITLE = ?,
                DESCRIPTION = ?,
                CAUSE = ?,
                LOCATION = ?,
                ACTIVITY_DATE = ?,
                START_TIME = ?,
                END_TIME = ?,
                CAPACITY = ?
            WHERE ID = ?
        `;

        await connection.query(query, [
            title.trim(),
            description.trim(),
            cause.trim(),
            location.trim(),
            activity_date,
            start_time,
            end_time,
            capacity,
            id
        ]);

        await connection.commit();

        return res.status(200).json({
            message: "Activity updated successfully"
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        return res.status(500).json({
            message: "Database error"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const deleteActivityById = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid activity ID"
        });
    }

    try {
        const query = "DELETE FROM ACTIVITIES WHERE ID = ?";

        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        return res.status(200).json({
            message: "Activity deleted successfully"
        });

    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                message: "Cannot delete an activity with reservations"
            });
        }

        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    retrieveAllActivities,
    retrieveActivityById,
    createActivity,
    updateActivityById,
    deleteActivityById
};