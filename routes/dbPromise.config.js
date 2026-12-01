const mysql = require('mysql2/promise');
const dotenv = require("dotenv").config();
const { logError, logWarn } = require('../utils/logger');

// The one connection pool for the whole process (db.config.js re-exports this
// same pool for its callback-style callers). pool.query/pool.execute borrow and
// return a connection themselves, so a query cannot leak one.
const dbPromise = mysql.createPool({
    host: process.env.DATA_HOST,
    user: process.env.DATA_USER,
    password: process.env.DATA_PASSWORD,
    database: process.env.DATA_MAIN_NAME,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 20,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
})

dbPromise.on("error", (error) => {
    logError("MySQL pool error", error);
});

const SLOW_QUERY_MS = Number(process.env.SLOW_QUERY_MS) || 500;

const logSlowQuery = (sql, startedAt) => {
    const duration = Date.now() - startedAt;
    if (duration < SLOW_QUERY_MS) return;
    const text = typeof sql === "string"
        ? sql.replace(/\s+/g, " ").trim().slice(0, 200)
        : String(sql);
    logWarn(`Slow query (${duration}ms): ${text}`);
};

// Timing only; the pool still owns connection handling and release.
["query", "execute"].forEach((method) => {
    const original = dbPromise[method].bind(dbPromise);
    dbPromise[method] = (...args) => {
        const startedAt = Date.now();
        const result = original(...args);
        if (result && typeof result.then === "function") {
            result.then(
                () => logSlowQuery(args[0], startedAt),
                () => logSlowQuery(args[0], startedAt)
            );
        }
        return result;
    };
});

// For the few places that need one connection for several statements (e.g.
// transactions). The release always happens, even when the handler throws.
dbPromise.withConnection = async (handler) => {
    const connection = await dbPromise.getConnection();
    try {
        return await handler(connection);
    } finally {
        connection.release();
    }
};

let closed = false;
dbPromise.closeDatabase = async () => {
    if (closed) return;
    closed = true;
    await dbPromise.end();
};

module.exports = dbPromise;
