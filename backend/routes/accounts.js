const router = require("express").Router();
const mongoose = require("mongoose");
const { randomBytes, createHash, timingSafeEqual } = require("node:crypto");
const derive = require("node:util").promisify(require("node:crypto").scrypt);

const User = mongoose.model(
  "User",
  new mongoose.Schema({
    email: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    salt: String,
    hash: Buffer,
  }),
);
const Session = mongoose.model(
  "Session",
  new mongoose.Schema({
    _id: String,
    user: mongoose.Schema.Types.ObjectId,
    expires: { type: Date, expires: 0 },
  }),
);

const digest = (token) => createHash("sha256").update(token).digest("hex");
const profile = ({ name, email }) => ({ name, email });
const cleanName = (value) =>
  typeof value === "string" && value.trim().length <= 60 && value.trim();

router.post(["/register", "/login"], async (req, res) => {
  const { email, password, name } = req.body || {};
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  )
    return res
      .status(400)
      .json({
        message: "Enter a valid email and an 8–128 character password.",
      });

  const address = email.trim().toLowerCase();
  let user;
  if (req.path === "/register") {
    if (!cleanName(name))
      return res
        .status(400)
        .json({ message: "Enter your name (up to 60 characters)." });
    const salt = randomBytes(16).toString("hex");
    const hash = await derive(password, salt, 64);
    try {
      await User.init();
      user = await User.create({
        email: address,
        name: cleanName(name),
        salt,
        hash,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      return res
        .status(409)
        .json({ message: "Email already registered. Sign in instead." });
    }
  } else {
    user = await User.findOne({ email: address });
    const hash = await derive(password, user?.salt || "unknown", 64);
    if (!user || !timingSafeEqual(hash, user.hash))
      return res.status(401).json({ message: "Incorrect email or password." });
  }
  const token = randomBytes(32).toString("hex");
  await Session.create({
    _id: digest(token),
    user: user._id,
    expires: Date.now() + 86400000,
  });
  res
    .status(req.path === "/register" ? 201 : 200)
    .json({ token, user: profile(user) });
});

async function authenticate(req, res, next) {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.get("authorization"))?.[1];
  const session =
    token &&
    (await Session.findOne({
      _id: digest(token),
      expires: { $gt: new Date() },
    }));
  const user =
    session && (await User.findById(session.user).select("name email"));
  if (!user) return res.status(401).json({ message: "Please sign in again." });
  req.user = user;
  req.sessionId = session._id;
  next();
}

router.use(authenticate);
router.get("/profile", (req, res) => res.json(profile(req.user)));
router.put("/profile", async (req, res) => {
  const name = cleanName(req.body?.name);
  if (!name)
    return res
      .status(400)
      .json({ message: "Enter your name (up to 60 characters)." });
  req.user.name = name;
  await req.user.save();
  res.json(profile(req.user));
});
router.post("/logout", async (req, res) => {
  await Session.deleteOne({ _id: req.sessionId });
  res.json({ success: true });
});
module.exports = { router, authenticate };
