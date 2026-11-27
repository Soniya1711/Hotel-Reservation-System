# Hotel Reservation System

## Project Overview

The Hotel Reservation and Management System is a web-based application designed to simplify hotel browsing, room reservations and hotel management. The system provides separate functionalities for customers, administrators and staff members.

The application follows the Model-View-Controller (MVC) architectural pattern to improve maintainability, modularity and separation of concerns.

## Project Objectives

- Provide a user-friendly hotel reservation platform.
- Allow customers to search and filter hotels and rooms.
- Enable customers to create accounts and manage reservations.
- Allow authorised staff and administrators to manage hotels, rooms and bookings.
- Ensure data integrity, security and reliable reservation management.

## Technologies Used

| Technology | Purpose |
|---|---|
| JavaScript | Application logic |
| Deno | Server-side runtime |
| MySQL | Database management |
| MySQL2 | Database connectivity |
| HTML | Web page structure |
| CSS | Styling and responsive design |
| MVC | Application architecture |
| Git and GitHub | Version control and source code management |

## System Features

### Customer Features

- Browse available hotels.
- Search and filter hotels.
- View hotel details.
- Browse and filter rooms.
- Create a customer account.
- Sign in and sign out securely.
- Make room reservations.
- View booking confirmations.
- Access personal booking history through the customer dashboard.
- Retrieve reservations through Manage Your Trips.
- Access About, Contact and FAQ pages.

### Administrator and Staff Features

- Secure staff and administrator login.
- Access the management dashboard.
- Add, edit and delete hotels.
- Add, edit and delete rooms.
- Upload room images.
- View and search customer reservations.
- Edit existing reservations.
- Confirm, cancel and complete bookings.
- View hotel, room and booking statistics.

## System Architecture

The application follows the Model-View-Controller (MVC) architecture:

- **Model:** Handles database operations and data management.
- **View:** Handles the presentation of information and user interfaces.
- **Controller:** Processes user requests, validates input and coordinates communication between models and views.

## Database

The application uses a MySQL database named `hotels_management`.

The database manages information related to:

- Hotels
- Rooms
- Bookings
- Customers
- Staff and administrators
- Authentication sessions

Relationships between database tables support data integrity and reservation management.

## Security and Data Protection

The system incorporates several security measures:

- Password hashing.
- Session-based authentication.
- Role-based access control.
- Server-side input validation.
- Parameterised database queries.
- Request origin validation for protected operations.
- Image upload validation.
- Prevention of overlapping room reservations.
- Environment variables for database credentials.
- Git exclusion of sensitive configuration files.

Actual database credentials are not included in the public repository.

## Installation and Setup

### Prerequisites

Ensure the following software is installed:

- Deno
- MySQL Server
- Git
- A web browser
- Visual Studio Code or another code editor

### 1. Clone the Repository

```bash
git clone https://github.com/Soniya1711/Hotel-Reservation-System.git
cd Hotel-Reservation-System
```

### 2. Configure Environment Variables

Create a `.env` file in the project's root directory using `.env.example` as a reference.

```env
DB_HOST=localhost
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=hotels_management
```

Replace the example values with your local MySQL credentials.

The `.env` file must not be committed to GitHub.

### 3. Set Up the Database

Start the MySQL server and create the database named `hotels_management`.

Run the database creation task:

```bash
deno task db-create
```

Ensure that the required database tables have been created and that the configured database user has the necessary permissions.

Staff and administrator accounts must be provisioned separately if they are not created by the database setup script.

### 4. Run the Application

```bash
deno task run
```

### 5. Access the Application

Customer website:

http://localhost:8000/

Staff and administrator login:

http://localhost:8000/login

## Project Structure

```text
Hotel-Reservation-System/
├── app/
│   ├── controllers/
│   ├── models/
│   ├── views/
│   ├── utils/
│   ├── db.js
│   ├── render.js
│   ├── adminrender.js
│   └── server.js
├── assets/
│   ├── admin.css
│   └── booking.js
├── uploads/
├── .env.example
├── .gitignore
├── deno.json
├── deno.lock
├── main.js
├── style.css
├── Hotel-back.jpg
└── README.md
```

The `uploads/` directory is excluded from Git and may need to be created locally. Previously uploaded room images are not included in the repository.

## Future Improvements

- Email notifications for booking confirmations and status updates.
- Online payment integration.
- Automated database backups.
- Advanced reporting and analytics.
- Enhanced accessibility and user experience.

## Academic Purpose

This project was developed as part of the Agile Development coursework to demonstrate practical software development, database management, MVC architecture, security and version control.

## GitHub Repository

https://github.com/Soniya1711/Hotel-Reservation-System