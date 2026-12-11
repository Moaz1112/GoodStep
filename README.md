# GoodStep

GoodStep is a website for volunteering and donations. The main idea is to help people find charity activities and support their community.

Users can create an account, log in and book a place in an activity. They can also cancel their booking, check their volunteering hours and request a donation collection from their home.

The admin can add new activities, edit or delete activities, check reservations and mark them as completed. The admin can also manage donations and check attendance reports.

The backend connects the website to the MySQL database. It checks user information, saves data and controls what users and admins can access.

## Technologies

1. Node.js
2. Express.js
3. MySQL
4. JavaScript
5. JSON

## Packages

1. express
2. mysql2
3. dotenv
4. bcrypt
5. jsonwebtoken
6. cookie-parser
7. express-rate-limit
8. cors

## How to Run

1. Download the backend project from GitHub.
2. Open the project in Visual Studio Code.
3. Install the required packages.
4. Start MySQL and create a database called goodstep.
5. Create the .env file using .env.example and add your settings.
6. Run the server.js file using Node.js.
7. Open the frontend.

The database tables are created automatically when the server starts.

## Admin Account

Create a normal account from the website.
Change the user role to admin in the MySQL database.
Log in again to access the admin dashboard.

## Frontend

https://github.com/Moaz1112/GoodStep-Frontend