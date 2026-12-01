const dbPromise = require("../../routes/dbPromise.config")
const { logError } = require("../../utils/logger")

// The poster overview page calls this once per ranked poster and waits for the
// JSON before rendering the row, so every branch has to answer the request.
const getPosterTitle = async (req, res) => {
    const posterId = req.params.posterId

    try {
        const [posters] = await dbPromise.query(
            "SELECT * FROM posterdecks WHERE poster_deck_id = ?",
            [posterId]
        )

        if (!Array.isArray(posters) || posters.length === 0) {
            // Keep the shape the overview page expects (an empty list) instead
            // of leaving the request open when the id has no poster.
            return res.json({ success: "PosterData", poster: [] })
        }

        return res.json({ success: "PosterData", poster: posters })
    } catch (error) {
        logError("Error fetching poster details", error)
        if (res.headersSent) return
        return res.status(500).json({ error: "Could not load poster details" })
    }
}

module.exports = getPosterTitle
