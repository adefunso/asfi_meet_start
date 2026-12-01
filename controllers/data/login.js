const login = async (req,res) =>{
    try{
    const {user, pass} = req.body
    const turnstileToken = req.body.turnstile_token || req.body.recaptcha || req.body["cf-turnstile-response"] || req.body["g-recaptcha-response"] || ""

    // TEMPORARY: Turnstile disabled while logins are tested locally.
    if(false && !turnstileToken){
        return res.json({status:"error", error:"Please complete the Turnstile verification."})
    }

    function getClientIP(req) {
        let ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;

        // Clean IPv6 localhost
        if (ip === "::1") ip = "127.0.0.1";

        return ip;
    }

async function response() {
        return  await fetch(`${process.env.ASFISCHOLAR_ENDPOINT}/api/login`, {
        method:"POST",
        body:JSON.stringify({
            user:user,
            pass:pass,
            turnstile_token: turnstileToken,
            remoteIp: getClientIP(req)
        }),
        headers:{
            "Content-type": "application/json"
        }
    }).then(res=>res.json())
    .then(data =>{
        return data
    })
}
    const responseData = await response()
    // expiresIn is not a cookie option, so the cookie used to die with the
    // browser session; maxAge keeps the user signed in for COOKIE_EXPIRES days
    const cookieExpiresDays = Number(process.env.COOKIE_EXPIRES) || 7
    const cookieOptions = {
        maxAge: cookieExpiresDays * 24 * 60 * 60 * 1000,
        expires: new Date(Date.now() + cookieExpiresDays * 24 * 60 * 60 * 1000),
        httpOnly: true
    } 
    if(responseData.success){
        res.cookie("posterUser", responseData.userToken, cookieOptions)
        // The cookie is enough for this domain, so the token stays out of the
        // URL and therefore out of the browser history and Referer headers
        const safeRedirect = (value, fallback) => {
            if (typeof value !== "string" || !value.trim()) return fallback;
            const v = value.trim();
            if (!v.startsWith("/") || v.startsWith("//")) return fallback;
            if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return fallback;
            return v;
        };
        const redirect = safeRedirect(req.body.redirect || req.query.redirect, "/dashboard");
        res.json({
            status: "success",
            success: "User Logged in",
            redirect: redirect
        })
    }else{
        return res.json({status:"error", error:responseData.error})
    }
}catch(error){
    console.log(error)
    return res.json({status:"error", error:error.message})
}
}

module.exports = login
