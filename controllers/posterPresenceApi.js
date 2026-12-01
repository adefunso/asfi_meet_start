const isAdmin = require("./utils/isAdmin")
const { logError } = require("../utils/logger")
const { callPosterApi } = require("../utils/posterAdminApi")

// Browser-facing JSON proxy for the poster app's presence endpoint. The shared
// admin key stays here on the server; only an admin session can read the count.
const posterPresenceApi = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: "Unauthorized" })
        }

        const roleAdmin = await isAdmin(req.user.email, req.user.username)

        if (!roleAdmin) {
            return res.status(403).json({ error: "Forbidden" })
        }

        const presence = await callPosterApi("/admin/posters/presence")

        res.setHeader("Cache-Control", "no-store")
        return res.json({
            success: true,
            usersLoggedIn: Number(presence.usersLoggedIn) || 0,
            usersViewingPosters: Number(presence.usersViewingPosters) || 0,
            windowSeconds: Number(presence.windowSeconds) || 0,
            updatedAt: presence.updatedAt || new Date().toISOString()
        })
    } catch (error) {
        logError(`Could not load poster presence for ${req.originalUrl}`, error)
        return res.status(502).json({ error: "Could not load poster activity" })
    }
}

module.exports = posterPresenceApi
