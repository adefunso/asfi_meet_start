const express = require("express")
const loginPage = require("../controllers/loginPage")
const signupPage = require("../controllers/signUpPage")
const CreatePage = require("../controllers/createPage")
const joinPage = require("../controllers/joinPage")
const managepostersPage = require("../controllers/managepostersPage")
const bulkPosterUploadPage = require("../controllers/bulkPosterUploadPage")
const { bulkPosterUploadAction, receivePosterFiles } = require("../controllers/bulkPosterUploadAction")
const manageposterIdsPage = require("../controllers/manageposterIdsPage")
const {
  deletePosterAction,
  assignPosterMeetingAction,
  createPosterIdsAction,
  importPosterIdsAction,
  deletePosterIdsAction,
  setPosterIdStatusAction
} = require("../controllers/posterAdminActions")
const joinMeeting = require("../controllers/data/joinMeeting")
const createMeeting = require("../controllers/data/createMeeting")
const login = require("../controllers/data/login")
const router = express.Router()
const bodyParser = require("body-parser");
const csrf = require('csurf');
const csrfProtection = csrf({ cookie: true });
const loggedIn = require("../controllers/data/loggedIn")
const channels = require("../controllers/data/channels")
const dashboard = require("../controllers/managemeetingsPage")
const meetingLinks = require("../controllers/data/meetingLinks")
const getMostLiked = require("../controllers/data/getMostLiked")
const getMostdisliked = require("../controllers/data/getMostDisliked")
const getMostRated = require("../controllers/data/getMostRated")
const getMostviewed = require("../controllers/data/getMostViewed")
const getPosterTitle = require("../controllers/data/getPosterTItle")
const posterOverVIew = require("../controllers/posterOverView")
const posterPresenceApi = require("../controllers/posterPresenceApi")
const recordingsPage = require("../controllers/recordingsPage")
const createRoomButton = require("../controllers/external/createRoom")
const deleteMeeting = require("../controllers/asfi_meet_v9/deleteMeeting")
const startASFIScholarCall = require("../controllers/asfi_meet_v9/startCallFromASFISCHOLAR")
const createAdmin = require("../controllers/asfi_meet_v9/createAdmin")
const manageAdminsPage = require("../controllers/manageAdminsPage")
const deleteAdmin = require("../controllers/asfi_meet_v9/deleteAdmin")
const asfiMeetFileUpload = require("../controllers/asfi_meet_v9/uploadToCloudinary")
const uploadRecordings = require("../controllers/asfi_meet_v9/uploadRecording")
const getRecordings = require("../controllers/asfi_meet_v9/getRecorfings")
const downloadAsMp4 = require("../controllers/asfi_meet_v9/downloadAsMp4")
const ScholarAdmin = require("../controllers/scholarAdmin/scholarAdminLoggedIn")
const SCholarManagePosters = require("../controllers/scholarAdmin/scholarManagePosters")
const scholarManageMeetings = require("../controllers/scholarAdmin/scholarmanageMeetings")
const getTotalPosters = require("../controllers/data/getTotalPosters")
const startMeeting = require("../controllers/asfi_meet_v9/startMeeting")
const resetMeeting = require("../controllers/asfi_meet_v9/resetMeeting")
const preRegistration = require("../controllers/data/preRegistration")
const getParticipants = require("../controllers/data/getParticipants")
const deleteParticipant = require("../controllers/data/deleteParticipant")
const adminPreReg = require("../controllers/asfi_meet_v9/admin/pre-reg-page")
const saveRegForm = require("../controllers/asfi_meet_v9/admin/save-reg-form")
const previewRegForm = require("../controllers/asfi_meet_v9/admin/preview-reg-form")
const multer = require('multer');
const NoLogInNeeded = require("../controllers/data/NoLoggedIN")
const getAllGuests = require("../controllers/asfi_meet_v9/admin/getAllGuests")
const deleteGuests = require("../controllers/asfi_meet_v9/admin/deleteGuests")
const createGuest = require("../controllers/asfi_meet_v9/admin/createGuest")
const GuestPage = require("../controllers/asfi_meet_v9/admin/guestsPage")
const validateGuest = require("../controllers/asfi_meet_v9/guests/validateGuest")
const testMeeting = require("../controllers/asfi_meet_v9/testMeeting")
const upload = multer(); // No dest = keep files in memory
const { createOriginGuard, getAllowedOrigins } = require("../middlewares/originGuard");
const { authLimiter, writeLimiter, uploadLimiter } = require("../middlewares/rateLimit");

router.use(express.json())
router.use(bodyParser.json());
router.use(bodyParser.urlencoded({ extended: true }));
router.use(express.urlencoded({ extended: true }));


// CORS headers are issued once in app.js for the allowlisted origins only.
// Anything coming from another origin is refused before it reaches a route.
router.use(createOriginGuard(getAllowedOrigins()));
router.get("/dashboard", loggedIn, dashboard)
router.get("/", async(req,res) =>{
    // Signed-in visitors get a Dashboard button instead of Sign In
    res.render("home", { signedIn: Boolean(req.cookies && req.cookies.posterUser) })
})
router.get("/terms", async(req,res) =>{
    res.render("terms")
})
router.get("/documentation", async(req,res) =>{
    res.render("documentation")
})
router.get("/register", signupPage)
router.get("/login", loginPage)
// TEMPORARY: authLimiter disabled while logins are tested locally.
router.post("/api/login", login)
router.get("/meetings", loggedIn, dashboard);

router.get("/recordings", loggedIn, recordingsPage);
router.get("/posteroverview", loggedIn, posterOverVIew); 
// Live "logged in / viewing posters" counts for the admin dashboard
router.get("/admin/posters/presence", loggedIn, posterPresenceApi)
router.get("/manageposters", loggedIn, managepostersPage)
router.post("/manageposters/delete", writeLimiter, loggedIn, deletePosterAction)
router.post("/manageposters/assign-meeting", writeLimiter, loggedIn, assignPosterMeetingAction)

// Bulk poster upload: several PDFs at once, named "title_presenter@email.com.pdf"
router.get("/manageposters/bulk", loggedIn, bulkPosterUploadPage)
router.post("/manageposters/bulk", uploadLimiter, loggedIn, receivePosterFiles, bulkPosterUploadAction)

// Admin poster id management: create, delete, activate/deactivate
router.get("/manageposterids", loggedIn, manageposterIdsPage)
router.post("/manageposterids/create", writeLimiter, loggedIn, createPosterIdsAction)
router.post("/manageposterids/import", uploadLimiter, upload.single("file"), loggedIn, importPosterIdsAction)
router.post("/manageposterids/delete", writeLimiter, loggedIn, deletePosterIdsAction)
router.post("/manageposterids/status", writeLimiter, loggedIn, setPosterIdStatusAction)
router.get("/allChannels", channels)
 
router.post("/createMeeting", writeLimiter, loggedIn, createMeeting)
router.get("/v9/m/:channel", meetingLinks)

router.get("/mostLiked", getMostLiked)
router.get("/mostDisliked", getMostdisliked)
router.get("/mostViewed", getMostviewed) 
router.get("/mostRated", getMostRated)
router.get("/posterDetails/:posterId", getPosterTitle)
// router.get("/:passphrase", async(req,res) =>{ 
//   const passPhrase = req.params.passPhrase 
//   res.redirect(`/v3/${passPhrase}`)
// })
// router.get("/v3/:channel", joinMeeting)
router.post("/deleteMeeting", loggedIn, deleteMeeting)
router.get("/create", loggedIn, CreatePage)
router.get("/createMeetingFromRequest", createRoomButton)
router.get("/join/:meeting", csrfProtection, NoLogInNeeded, joinPage)
router.get("/call/:meeting", startASFIScholarCall)
router.post("/createAdmin", loggedIn, createAdmin)
router.get("/createAdmin", loggedIn, manageAdminsPage)
router.post("/deleteAdmin", loggedIn, deleteAdmin)
router.post("/asfiMeetFileUpload", uploadLimiter, asfiMeetFileUpload)
router.post("/uploadRecording", uploadLimiter, uploadRecordings)
router.get("/r/download/:meetingId", downloadAsMp4)
router.get("/logout",(req,res) => {
  
  res.clearCookie('posterUser');

  res.redirect('/');
  
})

// FOr Scholar Admin 
router.get("/posters/:user", ScholarAdmin, SCholarManagePosters)
router.get("/meetings/:user", ScholarAdmin, scholarManageMeetings)
router.post("/getTotalPosters", getTotalPosters)
router.post("/meetings/start", loggedIn, startMeeting)
router.post("/meetings/reset", loggedIn, resetMeeting)
router.post("/meetings/test", loggedIn, testMeeting)

router.post("/pre-reg", writeLimiter, NoLogInNeeded, upload.none(), preRegistration)
router.get("/api/participants/:meetingId", loggedIn, getParticipants)
router.delete("/api/participants/delete/:participantId",  loggedIn, deleteParticipant)
router.get("/manage/pre-reg/:meetingId", csrfProtection, loggedIn, adminPreReg)
router.post("/manage/pre-reg/saveForm", csrfProtection, loggedIn, saveRegForm)
router.get("/preview/pre-reg/:meetingId", csrfProtection, loggedIn, previewRegForm)

// Guests 
router.get("/api/guests/:meetingId", loggedIn, getAllGuests)
router.delete("/api/guests/:id", loggedIn, deleteGuests)
router.post("/api/guests", writeLimiter, NoLogInNeeded, createGuest)
router.get("/manage/guests/:meetingId", loggedIn, GuestPage)
// TEMPORARY: authLimiter disabled while guest logins are tested locally.
router.post("/api/guests/login/user", upload.none(), validateGuest)


router.get("/participants/:meetingId", loggedIn, (req,res) => {
const meetingId = req.params.meetingId || "test-seminar-12345";
    res.render("participants-list", {meetingId, userId:req.user.id, page:1, limit:10, total:0, totalPages:0, participants:[], isActive:true})
})


router.get("/live", (req,res) => {
    res.redirect(`https://support.google.com/youtube/answer/2474026`)
})
router.get("*", async(req,res) =>{
    res.render("404", {message:"Page Not Found"})

    // res.json({error:"INVALID URL"})
})

module.exports  = router