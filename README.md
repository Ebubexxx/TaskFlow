🐘 Database Setup (PostgreSQL)
This project uses PostgreSQL. The database schema is provided as a .sql file.

📂 Database Script
The schema script is located at:

server/database/project_manager.sql

🛠 How to Import via pgAdmin
Create Database: Open pgAdmin, right-click on Databases > Create > Database... and name it taskflow_db.

Open Query Tool: Right-click your new database in the left sidebar and select Query Tool.

Open File: Click the Folder icon (Open File) in the Query Tool toolbar and select server/database/project_manager.sql.

Execute: Click the Play button (Execute/Refresh) or press F5 to create the tables.

or

Right click on Databases > Create > Databaase... and name it taskflow_db.

Open Restore: right click on the new database (taskflow_db) and select Restore.

On General: Format, select Plain. Filename then locate your file by click the small folder icon at the right.

Restore: click on the restore button when you have imported the file



⚙️ Connection Settings
Make sure your server/.env file matches your local PostgreSQL settings:

JWT_SECRET=MyRealSecret
PORT=5000
PB_HOST="localhost"
PB_PORT="5432"
PB_DATABASE="taskflow_db"
PB_USER="YourUsername"
PB_PASSWORD="yourpassword"

🚀 TaskFlow
TaskFlow is a robust project management tool designed to help teams organize tasks, track progress, and stay synced.

✨ Key Features
Task Tracking: Create, edit, and delete project tasks with ease.

User Roles: Manage team members and assign responsibilities (Project Manager vs. Developer).

Real-time Updates: Stay on top of deadlines with status tracking (To-Do, In Progress, Done).

Secure Backend: Built with a Node.js server and a secure PostgreSQL database.

💻 Tech Stack
Frontend: React.js (via Vite)

Backend: Node.js & Express

Database: PostgreSQL (Managed via pgAdmin)

Styling: CSS3 / [Tailwind]

<img width="928" height="402" alt="image" src="https://github.com/user-attachments/assets/664ae17d-3055-4644-8c7e-8ac6564ed5c3" />


Version Control: Git & GitHub
