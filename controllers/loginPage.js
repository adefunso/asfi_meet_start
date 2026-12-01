const { config } = require("dotenv")
config()

const safeRedirect = (value, fallback) => {
    if (typeof value !== "string" || !value.trim()) return fallback;
    const v = value.trim();
    if (!v.startsWith("/") || v.startsWith("//")) return fallback;
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return fallback;
    return v;
};

const loginPage = async (req, res) => {
    const redirect = safeRedirect(req.query.redirect, "/dashboard");
    if (req.cookies.posterUser) {
        return res.redirect(redirect);
    }
    return res.render("signin", {
        meetingId: "",
        turnstile_site_key: process.env.TURNSTILE_SITE_KEY || "",
        redirect: req.query.redirect ? redirect : ""
    });
};

module.exports = loginPage;
