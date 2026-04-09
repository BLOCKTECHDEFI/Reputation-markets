// ═══════════════════════════════════════
// SERVER.JS — Rep Markets X OAuth Server
// ═══════════════════════════════════════
require("dotenv").config();
const express = require("express");
const session = require("express-session");
const axios = require("axios");
const crypto = require("crypto");
const path = require("path");

const app = express();

// ── Serve your frontend files statically ──
// This means http://127.0.0.1:3000/profile.html will load your site
app.use(express.static(path.join(__dirname)));

// ── Session setup ──
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }, // set to true only if using HTTPS
  }),
);

// ── PKCE helpers (X OAuth 2.0 requires this) ──
function generateCodeVerifier() {
  return crypto.randomBytes(32).toString("base64url");
}

function generateCodeChallenge(verifier) {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

// ── STEP 1: Frontend hits this to start login ──
// Redirects user to X login page
app.get("/auth/x", (req, res) => {
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);
  const state = crypto.randomBytes(16).toString("hex");

  // Save these in session — we need them when X calls back
  req.session.codeVerifier = codeVerifier;
  req.session.state = state;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.X_CLIENT_ID,
    redirect_uri: process.env.CALLBACK_URL,
    scope: "tweet.read users.read offline.access",
    state: state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  res.redirect(`https://twitter.com/i/oauth2/authorize?${params.toString()}`);
});

// ── STEP 2: X redirects back here after user logs in ──
app.get("/callback", async (req, res) => {
  const { code, state } = req.query;

  // Security check — state must match
  if (state !== req.session.state) {
    return res.status(400).send("State mismatch — possible CSRF attack.");
  }

  try {
    // Exchange the code for an access token
    const tokenResponse = await axios.post(
      "https://api.twitter.com/2/oauth2/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        redirect_uri: process.env.CALLBACK_URL,
        code_verifier: req.session.codeVerifier,
      }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${Buffer.from(
            `${process.env.X_CLIENT_ID}:${process.env.X_CLIENT_SECRET}`,
          ).toString("base64")}`,
        },
      },
    );

    const accessToken = tokenResponse.data.access_token;

    // Fetch the user's X profile data
    const userResponse = await axios.get(
      "https://api.twitter.com/2/users/me?user.fields=profile_image_url,public_metrics,name,username",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    const xUser = userResponse.data.data;

    // Build the user object we send to the frontend
    const userData = {
      name: xUser.name,
      handle: `@${xUser.username}`,
      pfp: xUser.profile_image_url.replace("_normal", "_400x400"), // get full size pfp
      followers: xUser.public_metrics.followers_count.toLocaleString(),
      following: xUser.public_metrics.following_count.toLocaleString(),
      // Randomly assigned until Prints is integrated
      rank: Math.floor(Math.random() * 200) + 1,
      calculatedScore: Math.floor(Math.random() * 41) + 50, // random between 50-90
    };

    // Save user in session
    req.session.user = userData;

    // Redirect back to profile page — JS will detect the login
    res.redirect("/profile.html?loggedin=true");
  } catch (err) {
    console.error("OAuth error:", err.response?.data || err.message);
    res
      .status(500)
      .send("Login failed. Check your X app settings and try again.");
  }
});

// ── STEP 3: Frontend polls this to get user data after redirect ──
app.get("/api/me", (req, res) => {
  if (req.session.user) {
    res.json({ success: true, user: req.session.user });
  } else {
    res.json({ success: false });
  }
});

// ── STEP 4: Logout endpoint ──
app.get("/api/logout", (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// ── Start server ──
const PORT = process.env.PORT || 3000;
app.listen(PORT, "127.0.0.1", () => {
  console.log(`\n✅ Rep Markets server running`);
  console.log(`🌐 Open your site at: http://127.0.0.1:${PORT}/profile.html\n`);
});
