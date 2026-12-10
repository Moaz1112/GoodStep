const express = require('express');

const {
    createReservation,
    retrieveMyReservations,
    cancelReservation,
    retrieveAllReservations,
    updateReservation
} = require('../controllers/reservationController');

const {
    verifyToken,
    verifyAdmin
} = require('../middlewares/authMiddlewares');

const reservationRouter = express.Router();

reservationRouter.post('/', verifyToken, createReservation);

reservationRouter.get('/me', verifyToken, retrieveMyReservations);

reservationRouter.delete('/:id', verifyToken, cancelReservation);

reservationRouter.get('/', verifyAdmin, retrieveAllReservations);

reservationRouter.put('/:id', verifyAdmin, updateReservation);

module.exports = reservationRouter;