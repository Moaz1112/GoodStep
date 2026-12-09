const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
dotenv.config();

const db = mysql.createPool({
    host: "localhost",
    port: 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

const createUsersTable = `
    CREATE TABLE IF NOT EXISTS USERS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USERNAME VARCHAR(100) NOT NULL,
        EMAIL VARCHAR(255) NOT NULL UNIQUE,
        PASSWORD VARCHAR(255) NOT NULL,
        ROLE VARCHAR(50) NOT NULL DEFAULT 'user'
    );
`;

const createActivitiesTable = `
    CREATE TABLE IF NOT EXISTS ACTIVITIES (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        TITLE VARCHAR(100) NOT NULL,
        DESCRIPTION TEXT NOT NULL,
        CAUSE VARCHAR(100) NOT NULL,
        LOCATION VARCHAR(255) NOT NULL,
        ACTIVITY_DATE DATE NOT NULL,
        START_TIME TIME NOT NULL,
        END_TIME TIME NOT NULL,
        CAPACITY INT NOT NULL
    );
`;

const createReservationsTable = `
    CREATE TABLE IF NOT EXISTS RESERVATIONS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        ACTIVITY_ID INT NOT NULL,
        STATUS VARCHAR(20) NOT NULL DEFAULT 'Registered',
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID),
        FOREIGN KEY (ACTIVITY_ID) REFERENCES ACTIVITIES(ID),
        UNIQUE (USER_ID, ACTIVITY_ID)
    );
`;

const createDonationsTable = `
    CREATE TABLE IF NOT EXISTS DONATIONS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        AMOUNT DECIMAL(10,2) NOT NULL,
        CAUSE VARCHAR(100) NOT NULL,
        PAYMENT_METHOD VARCHAR(20) NOT NULL,
        ADDRESS VARCHAR(255) NOT NULL,
        PHONE VARCHAR(20) NOT NULL,
        STATUS VARCHAR(20) NOT NULL DEFAULT 'Pending',
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID)
    );
`;

module.exports = {
    db,
    createUsersTable,
    createActivitiesTable,
    createReservationsTable,
    createDonationsTable
};