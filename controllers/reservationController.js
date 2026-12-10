const { db } = require('../db');

const createReservation = async (req, res) => {
    const userId = req.user.id;
    const { activity_id } = req.body || {};
    const activityId = Number(activity_id);

    if (!Number.isSafeInteger(activityId) || activityId <= 0) {
        return res.status(400).json({
            message: "Invalid activity ID"
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [activities] = await connection.query(
            "SELECT * FROM ACTIVITIES WHERE ID = ? FOR UPDATE",
            [activityId]
        );

        if (activities.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Activity not found"
            });
        }

        const [reservations] = await connection.query(
            "SELECT * FROM RESERVATIONS WHERE USER_ID = ? AND ACTIVITY_ID = ?",
            [userId, activityId]
        );

        if (reservations.length > 0 && reservations[0].STATUS !== 'Cancelled') {
            await connection.rollback();

            return res.status(409).json({
                message: "You already have a reservation"
            });
        }

        const [rows] = await connection.query(
            "SELECT COUNT(*) AS TOTAL FROM RESERVATIONS WHERE ACTIVITY_ID = ? AND STATUS != 'Cancelled'",
            [activityId]
        );

        if (rows[0].TOTAL >= activities[0].CAPACITY) {
            await connection.rollback();

            return res.status(409).json({
                message: "No available slots"
            });
        }

        if (reservations.length > 0) {
            await connection.query(
                "UPDATE RESERVATIONS SET STATUS = 'Registered' WHERE ID = ?",
                [reservations[0].ID]
            );
        } else {
            await connection.query(
                "INSERT INTO RESERVATIONS (USER_ID, ACTIVITY_ID, STATUS) VALUES (?, ?, ?)",
                [userId, activityId, 'Registered']
            );
        }

        await connection.commit();

        return res.status(201).json({
            message: "Reservation created successfully"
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

const retrieveMyReservations = async (req, res) => {
    const userId = req.user.id;

    try {
        const query = `
            SELECT r.ID, r.ACTIVITY_ID, r.STATUS,
                a.TITLE, a.CAUSE, a.LOCATION,
                a.ACTIVITY_DATE, a.START_TIME, a.END_TIME
            FROM RESERVATIONS AS r
            INNER JOIN ACTIVITIES AS a
                ON r.ACTIVITY_ID = a.ID
            WHERE r.USER_ID = ?
        `;

        const [reservations] = await db.query(query, [userId]);

        return res.status(200).json({
            status: "success",
            results: reservations.length,
            data: reservations
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const cancelReservation = async (req, res) => {
    const id = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid reservation ID"
        });
    }

    try {
        const query = `
            UPDATE RESERVATIONS SET STATUS = 'Cancelled'
            WHERE ID = ? AND USER_ID = ? AND STATUS = 'Registered'
        `;

        const [result] = await db.query(query, [id, userId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Reservation not found or cannot be cancelled"
            });
        }

        return res.status(200).json({
            message: "Reservation cancelled successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const retrieveAllReservations = async (req, res) => {
    try {
        const query = `
            SELECT r.ID, r.USER_ID, r.ACTIVITY_ID,
                r.STATUS, u.USERNAME, u.EMAIL,
                a.TITLE, a.CAUSE, a.ACTIVITY_DATE,
                a.START_TIME, a.END_TIME
            FROM RESERVATIONS AS r
            INNER JOIN USERS AS u ON r.USER_ID = u.ID
            INNER JOIN ACTIVITIES AS a ON r.ACTIVITY_ID = a.ID
        `;

        const [reservations] = await db.query(query);

        return res.status(200).json({
            status: "success",
            results: reservations.length,
            data: reservations
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const updateReservation = async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid reservation ID"
        });
    }

    if (status !== 'Completed') {
        return res.status(400).json({
            message: "Invalid reservation status"
        });
    }

    try {
        const query = `
            UPDATE RESERVATIONS SET STATUS = ?
            WHERE ID = ? AND STATUS = 'Registered'
        `;

        const [result] = await db.query(query, [status, id]);

        if (result.affectedRows === 0) {
            return res.status(409).json({
                message: "Reservation cannot be completed"
            });
        }

        return res.status(200).json({
            message: "Reservation updated successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const retrieveVolunteerHistory = async (req, res) => {
    const userId = req.user.id;

    try {
        const query = `
            SELECT r.ID, r.STATUS,
                a.TITLE, a.CAUSE, a.LOCATION,
                a.ACTIVITY_DATE, a.START_TIME, a.END_TIME,
                (TIME_TO_SEC(a.END_TIME) - TIME_TO_SEC(a.START_TIME)) / 3600 AS HOURS
            FROM RESERVATIONS AS r
            INNER JOIN ACTIVITIES AS a
                ON r.ACTIVITY_ID = a.ID
            WHERE r.USER_ID = ? AND r.STATUS = 'Completed'
        `;

        const [history] = await db.query(query, [userId]);

        let totalHours = 0;

        for (let i = 0; i < history.length; i++) {
            totalHours = totalHours + Number(history[i].HOURS);
        }

        return res.status(200).json({
            status: "success",
            completedActivities: history.length,
            totalHours: totalHours,
            data: history
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const retrieveAttendanceReports = async (req, res) => {
    const date = req.query.date;
    const cause = req.query.cause;

    if (date !== undefined && typeof date !== 'string') {
        return res.status(400).json({
            message: "Invalid date"
        });
    }

    if (cause !== undefined && typeof cause !== 'string') {
        return res.status(400).json({
            message: "Invalid cause"
        });
    }

    try {
        let query = `
            SELECT a.ID, a.TITLE, a.CAUSE,
                a.ACTIVITY_DATE, a.CAPACITY,
                COUNT(r.ID) AS ATTENDED_VOLUNTEERS
            FROM ACTIVITIES AS a
            LEFT JOIN RESERVATIONS AS r
                ON a.ID = r.ACTIVITY_ID
                AND r.STATUS = 'Completed'
        `;

        let values = [];

        if (date && cause) {
            query = query + " WHERE a.ACTIVITY_DATE = ? AND a.CAUSE = ?";
            values = [date, cause];
        } else if (date) {
            query = query + " WHERE a.ACTIVITY_DATE = ?";
            values = [date];
        } else if (cause) {
            query = query + " WHERE a.CAUSE = ?";
            values = [cause];
        }

        query = query + " GROUP BY a.ID";

        const [reports] = await db.query(query, values);

        return res.status(200).json({
            status: "success",
            results: reports.length,
            data: reports
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    createReservation,
    retrieveMyReservations,
    cancelReservation,
    retrieveAllReservations,
    updateReservation,
    retrieveVolunteerHistory,
    retrieveAttendanceReports
};