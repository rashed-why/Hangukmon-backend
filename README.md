# MOP Starter Kit

A **production-ready** NestJS template designed to accelerate project development by providing **pre-configured authentication, data fetching, admin setup, and best practices**. This starter kit is built by the **MOP Team** to ensure faster and more efficient project delivery.

## 🚀 Features


## 📦 Installation

1. **Clone the repository:**
   ```sh
   git clone https://github.com/globalmsq/mop-backend-template.git
   cd mop-backend-template
   ```

2. **Install dependencies:**
   ```sh
   yarn install
   ```

3. **Set up environment variables:**
   - Copy `.env.template` to `.env` and configure database credentials and JWT secrets.

4. **Run database migrations:**

   To manage database migrations effectively, follow these steps:

   #### i. Generate a New Migration
   To create a new migration for a specific database, run the following command:
   ```sh
   yarn migration:generate ./src/migrations/<DB_TYPE>/<MigrationName>
   ```
   Replace `<DB_TYPE>` with the target database (`mysql`, `postgres`, or `sqlite`), and `<MigrationName>` with a descriptive name for your migration.

   **Example:**
   ```sh
   yarn migration:generate ./src/migrations/mysql/initialMigration
   ```
   ```sh
   yarn migration:generate ./src/migrations/postgres/initialMigration
   ```

   #### ii. Run Migrations
   After generating a migration, apply it to the database using:
   ```sh
   yarn run migration:run
   ```
   This executes all pending migrations and updates the database schema accordingly.

   #### iii. Revert a Migration
   If you need to roll back the last applied migration, use:
   ```sh
   yarn run migration:revert
   ```
   This undoes the most recent migration, restoring the database to its previous state.

5. **Run database seeder:**
   ```sh
   yarn seed
   ```


## 🔥 Running the Application

  ### **Development Mode**
  ```sh
  yarn run start:dev
  ```
  ### **Production Mode**
  ```sh
  yarn run build
  yarn run start:prod
  ```

## 📘 API Documentation

After starting the server, access the API documentation at:
```sh
http://localhost:4000/docs
```

## 🔥 Contributing

We welcome contributions! Please follow these steps:
1. **Fork the repository**
2. **Create a feature branch** (`feature/your-feature`)
3. **Commit changes** with proper messages
4. **Submit a Pull Request**

---

## 🚀 **Built with ❤️ by the MOP Team** 🚀

