# Gator

Gator is a command-line RSS feed aggregator written in TypeScript. It allows you to register users, follow RSS feeds, and aggregate posts from those feeds into a local PostgreSQL database for browsing.

## Prerequisites

To run Gator, you'll need the following installed:

- **Node.js**: Version `22.15.0` or higher (refer to `.nvmrc`).
- **PostgreSQL**: A running PostgreSQL instance.
- **npm**: Node Package Manager (comes with Node.js).

## Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/dimitarpapalazov/gator.git
    cd gator
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Setup the database:**
    Create a PostgreSQL database for the project.

4.  **Run migrations:**
    Use Drizzle to set up the database schema:
    ```bash
    npm run migrate
    ```

## Configuration

Gator uses a configuration file located in your home directory: `~/.gatorconfig.json`. You must create this file manually before running the program.

Create the file with the following structure:

```json
{
  "db_url": "postgres://username:password@localhost:5432/gator_db",
  "current_user_name": "your_username"
}
```

- `db_url`: The connection string for your PostgreSQL database.
- `current_user_name`: (Optional) The username of the currently "logged-in" user. This is updated automatically by the `login` and `register` commands.

## Usage

Run the program using `npm run start -- <command> [arguments]`.

### Available Commands

#### User Management

- **`register <username>`**: Creates a new user in the database and sets them as the current user in the config file.
- **`login <username>`**: Sets an existing user as the current user in the config file.
- **`users`**: Lists all registered users, indicating which one is currently logged in.

#### Feed Management

- **`addfeed <name> <url>`**: Adds a new RSS feed to the database and automatically follows it for the current user. (Requires login)
- **`feeds`**: Lists all feeds in the database, along with the users who follow them.
- **`follow <url>`**: Follows an existing feed for the current user. (Requires login)
- **`unfollow <url>`**: Unfollows a feed for the current user. (Requires login)
- **`following`**: Lists all feeds the current user is following. (Requires login)

#### Aggregation and Browsing

- **`agg <duration>`**: Starts the feed aggregator. It will fetch new posts from all registered feeds at the specified interval.
    - Example durations: `30s`, `1m`, `2h`.
    - Use `Ctrl+C` to stop the aggregator.
- **`browse [limit]`**: Displays posts from the feeds followed by the current user.
    - `limit`: (Optional) The maximum number of posts to display. Defaults to `2`. (Requires login)

#### System

- **`reset`**: **Warning!** This will delete all users, feeds, and feed follows from the database. Use with caution.

## License

This project is licensed under the ISC License.
