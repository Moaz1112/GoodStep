const express = require('express');

const {
    createReservation,
    retrieveMyReservations,
    cancelReservation,
    retrieveAllReservations,
    updateReservation,
    retrieveVolunteerHistory,
    retrieveAttendanceReports
} = require('../controllers/reservationController');

const {
    verifyToken,
    verifyAdmin
} = require('../middlewares/authMiddlewares');

const reservationRouter = express.Router();

reservationRouter.post('/', verifyToken, createReservation);

reservationRouter.get('/me', verifyToken, retrieveMyReservations);

reservationRouter.get('/history', verifyToken, retrieveVolunteerHistory);

reservationRouter.get('/reports', verifyAdmin, retrieveAttendanceReports);

reservationRouter.delete('/:id', verifyToken, cancelReservation);

reservationRouter.get('/', verifyAdmin, retrieveAllReservations);

reservationRouter.put('/:id', verifyAdmin, updateReservation);

module.exports = reservationRouter;