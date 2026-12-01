const { config } = require("dotenv")
config()

const validateSession = require("../utils/validateSession")
const { logError, logWarn } = require("../../utils/logger")

const withoutToken = (originalUrl) => {
    try {
        const url = new URL(originalUrl, "http://localhost");
        url.searchParams.delete("token");
        return `${url.pathname}${url.search}`;
    } catch (error) {
        return "/";
    }
};

const signinLocals = (req) => ({
    meetingId: req.params.meetingId || "",
    turnstile_site_key: process.env.TURNSTILE_SITE_KEY || "",
    redirect: withoutToken(req.originalUrl)
})

// How long a token that arrived in the URL is remembered on this domain
const TOKEN_COOKIE_MAX_AGE = (Number(process.env.COOKIE_EXPIRES) || 7) * 24 * 60 * 60 * 1000


const loggedIn = async (req, res, next) => {
    // Links from the poster app carry the session as ?token=..., because a cookie
    // set on that domain is not sent here
    const urlToken = typeof req.query.token === "string" ? req.query.token.trim() : ""
    const token = req.cookies.posterUser || urlToken

    if (!token) {
        return res.render("signin", signinLocals(req))
    }

    try {
        const data = await validateSession(token)

        if (data && data.userInfo) {
            req.user = data.userInfo

            // Remember it here too, so the next page does not need the token in
            // its URL, then drop it from the address bar: otherwise it stays in
            // the browser history and leaks through the Referer header to the
            // CDNs the page loads from
            if (urlToken) {
                res.cookie("posterUser", urlToken, { maxAge: TOKEN_COOKIE_MAX_AGE, httpOnly: true })
                return res.redirect(302, withoutToken(req.originalUrl))
            }

            return next()
        }

        logWarn(`Login rejected for ${req.method} ${req.originalUrl}: ${(data && data.error) || "no userInfo in response"}`)
        return res.render("signin", signinLocals(req))
    } catch (error) {
        // A failed auth lookup used to crash the process with an unhandled rejection
        logError(`Could not validate login for ${req.method} ${req.originalUrl}`, error)
        return res.status(503).render("signin", {
            ...signinLocals(req),
            authError: "We could not verify your session right now. Please try again in a moment."
        })
    }
}

module.exports = loggedIn
