const { db } = require('../db');

const retrieveAllActivities = async (req, res) => {
    try {
        const query = "SELECT * FROM ACTIVITIES";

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
        const query = "SELECT * FROM ACTIVITIES WHERE ID = ?";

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
            title,
            description,
            cause,
            location,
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

        const [result] = await db.query(query, [
            title,
            description,
            cause,
            location,
            activity_date,
            start_time,
            end_time,
            capacity,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        return res.status(200).json({
            message: "Activity updated successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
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