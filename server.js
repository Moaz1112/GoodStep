const { app } = require('./index.js');
const {
    db,
    createUsersTable,
    createActivitiesTable,
    createReservationsTable,
    createDonationsTable
} = require('./db.js');

const dotenv = require('dotenv');
dotenv.config();

async function startServer() {
    try {
        await db.query(createUsersTable);
        console.log('Users table created or already exists.');

        await db.query(createActivitiesTable);
        console.log('Activities table created or already exists.');

        await db.query(createReservationsTable);
        console.log('Reservations table created or already exists.');

        await db.query(createDonationsTable);
        console.log('Donations table created or already exists.');

        app.listen(process.env.PORT, process.env.HOSTNAME, () => {
            console.log(`Server is running at http://${process.env.HOSTNAME}:${process.env.PORT}`);
        });

    } catch (error) {
        console.error('Error initializing the database:', error);
        process.exitCode = 1;
        await db.end();
    }
}

startServer();