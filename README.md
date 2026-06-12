# RideShareApp Setup & Running Instructions

Welcome to **RideShareApp**! This is a complete, fully functional ride-sharing platform similar to Uber/Ola, featuring dynamic role dashboards (Rider, Driver, Admin), ride matching, distance/fare estimations, and visual simulation tracking.

---

## Technical Stack
* **Backend**: Spring Boot 3.x, Spring Data JPA, Spring Security, JWT (jjwt), Java 17+, Maven
* **Frontend**: React.js 18.x, Vite, Vanilla CSS 3 (Outfit Font)
* **Database**: MySQL 8.x

---

## 1. Database Setup (MySQL)

1. Open your MySQL command-line client, Workbench, or favorite SQL editor.
2. Create the target database:
   ```sql
   CREATE DATABASE rideshare_db;
   ```
3. Load and execute the SQL scripts (located in `/database/` folder) in this order:
   * Execute `/database/schema.sql` to create all tables and constraints.
   * Execute `/database/data.sql` to populate sample accounts, drivers, trips, and payments.

> [!NOTE]
> Ensure your MySQL server is running on the default port `3306`. If your root password is not `root`, modify the DB password property in `backend/src/main/resources/application.properties` to match your configurations.

---

## 2. Backend Setup & Run (IntelliJ IDEA)

1. **Launch IntelliJ IDEA** and select **Open** or **Import**.
2. Navigate to and select the folder:
   `[workspace_path]/RideShareApp/backend`
3. Click **OK** to import it as a **Maven Project**. IntelliJ will download dependencies listed in `pom.xml`.
4. Open the `src/main/resources/application.properties` file and double-check your database credentials:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=your_mysql_password
   ```
5. Wait for indexing to complete. Locate the main runner class:
   `src/main/java/com/rideshare/app/RideShareAppApplication.java`
6. Right-click on `RideShareAppApplication.java` and click **Run 'RideShareAppApplication'**.
7. The Spring Boot backend server will start running on **`http://localhost:8080`**.

---

## 3. Frontend Setup & Run (VS Code)

1. **Launch VS Code**.
2. Click **File > Open Folder...** and select the folder:
   `[workspace_path]/RideShareApp/frontend`
3. Open a new terminal in VS Code (**Ctrl+`** or **Terminal > New Terminal**).
4. Run the following command to install required Node.js packages:
   ```bash
   npm install
   ```
5. Once installation finishes, start the local Vite development server:
   ```bash
   npm run dev
   ```
6. The frontend will start running on **`http://localhost:5173`**. Ctrl+click the link in the terminal to open it in your browser.

---

## 4. Test Accounts & Logins

You can log in to the application using the following test credentials. All accounts use the default password **`password123`**:

| User Name | Role | Email | Password | Details |
|---|---|---|---|---|
| **Alice Smith** | RIDER | `alice@rideshare.com` | `password123` | Active rider account with trip history. |
| **Bob Johnson** | RIDER | `bob@rideshare.com` | `password123` | Active rider account. |
| **David Miller** | DRIVER | `david@rideshare.com` | `password123` | Approved driver with active Sedan `TX-77A-9988`. |
| **Eva Green** | DRIVER | `eva@rideshare.com` | `password123` | Approved driver with active SUV `CA-55B-1122`. |
| **Frank Wright** | DRIVER | `frank@rideshare.com` | `password123` | Pending verification status. |
| **Admin Master** | ADMIN | `admin@rideshare.com` | `password123` | Administrator account. |

---

## 5. Offline Fallback Mode (Dual-Mode Integration)

To provide a seamless developer experience, the React frontend features a **Dual-Mode API service**:
* **Online Mode (Spring Boot + MySQL)**: The frontend automatically queries the local Spring Boot server endpoints and uses token-based JWT authentication.
* **Offline Mock Fallback Mode**: If the Spring Boot backend server is not running or MySQL is not set up, the API service will fallback to a simulated local storage database. 
* You can test the entire ride-sharing booking flow, accept ride requests as a driver, verify details, and block users as an admin **immediately in the browser**, even before importing the project to IntelliJ or starting MySQL!
