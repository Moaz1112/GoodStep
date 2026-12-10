const express = require('express');

const {
    createDonation,
    retrieveMyDonations,
    retrieveAllDonations,
    updateDonation
} = require('../controllers/donationController');

const {
    verifyToken,
    verifyAdmin
} = require('../middlewares/authMiddlewares');

const donationRouter = express.Router();

donationRouter.post('/', verifyToken, createDonation);

donationRouter.get('/me', verifyToken, retrieveMyDonations);

donationRouter.get('/', verifyAdmin, retrieveAllDonations);

donationRouter.put('/:id', verifyAdmin, updateDonation);

module.exports = donationRouter;