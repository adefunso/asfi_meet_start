const { config } = require('dotenv');
const { logError, logInfo } = require('../utils/logger');

config();

// There used to be a second pool here (mysql2 callback API). It doubled the
// number of connections this process opened to the same database, so this file
// now re-exports the single pool from dbPromise.config for its callback-style
// callers.
const dbPromise = require('./dbPromise.config');

function query(sql, params, callback) {
    if (typeof params === "function") {
        callback = params;
        params = undefined;
    }

    const promise = params === undefined ? dbPromise.query(sql) : dbPromise.query(sql, params);

    if (typeof callback !== "function") return promise;

    promise.then(
        ([results, fields]) => {
            try {
                callback(null, results, fields);
            } catch (callbackError) {
                logError("Error in query callback", callbackError);
            }
        },
        (error) => {
            logError("Error executing query", error);
            callback(error, null);
        }
    );
}

const db = {
    query,
    on: (...args) => dbPromise.on(...args)
};

async function connectToDatabase() {
    try {
        await dbPromise.withConnection(async () => {
            logInfo("Connected to the database (pool).");
        });
        return null;
    } catch (error) {
        logError("Error connecting to the database", error);
        return error;
    }
}

connectToDatabase();

function executeQuery(sql, params, callback) {
    return db.query(sql, params, callback);
}

async function closeDatabase() {
    await dbPromise.closeDatabase();
}

module.exports = {
    db,
    connectToDatabase,
    executeQuery,
    closeDatabase
};
