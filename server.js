const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3009;
const DATA_DIR = path.join(__dirname, "data");
const SEED_PATH = path.join(DATA_DIR, "seed.json");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const RULES = [
  {
    id: "urgency",
    label: "Pressure to act immediately",
    weight: 18,
    test: (text) => /\b(urgent|immediately|right now|within \d+ (minutes|hours)|account will be locked|final notice|act now)\b/i.test(text),
    explain: "The message tries to rush you so you skip a calm check.",
  },
  {
    id: "otp",
    label: "Asks for an OTP, PIN, or password",
    weight: 28,
    test: (text) => /\b(otp|one[- ]time password|pin|password|cvv|upi pin)\b/i.test(text),
    explain: "Banks and genuine services do not ask you to share an OTP, PIN, or password in a message.",
  },
  {
    id: "prize",
    label: "Unexpected prize or lottery",
    weight: 20,
    test: (text) => /\b(you won|lottery|prize|congratulations|jackpot|reward of)\b/i.test(text),
    explain: "A surprise prize you did not enter is a common lure.",
  },
  {
    id: "payment",
    label: "Asks for money, gift cards, or a fee",
    weight: 22,
    test: (text) => /\b(gift cards?|processing fee|customs fee|pay now|send money|wire|upi)\b/i.test(text),
    explain: "A request to pay a fee or buy gift cards before you receive money is a warning sign.",
  },
  {
    id: "link",
    label: "Pushes a link to verify or pay",
    weight: 16,
    test: (text) => /(https?:\/\/|www\.|bit\.ly|tinyurl)/i.test(text),
    explain: "A link in an unexpected message can lead to a fake page. Open the official app or site yourself instead.",
  },
  {
    id: "secrecy",
    label: "Asks you to keep it secret",
    weight: 14,
    test: (text) => /\b(keep this secret|do not tell|don't tell|confidential offer)\b/i.test(text),
    explain: "A request for secrecy is meant to stop you from asking someone you trust.",
  },
  {
    id: "impersonation",
    label: "Claims to be a bank, courier, or office",
    weight: 12,
    test: (text) => /\b(your bank|income tax|customs|courier|parcel|kyc|account will be)\b/i.test(text),
    explain: "Scam messages often borrow the name of a bank, courier, or government office.",
  },
  {
    id: "remote",
    label: "Asks you to install remote-access software",
    weight: 24,
    test: (text) => /\b(anydesk|teamviewer|remote access|install this app to fix)\b/i.test(text),
    explain: "A stranger asking you to install remote-access software is a serious warning sign.",
  },
];

function loadStore() {
  if (!fs.existsSync(STORE_PATH)) {
    fs.copyFileSync(SEED_PATH, STORE_PATH);
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
}

function saveStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function riskFromScore(score, signCount) {
  if (score >= 50 || signCount >= 3) return "high";
  if (score >= 20 || signCount >= 1) return "medium";
  return "low";
}

function saferNextSteps(risk) {
  const common = [
    "Do not click links or open attachments from this message.",
    "Do not share an OTP, PIN, password, or card details.",
    "Contact the organisation using a phone number or app you already know, not the contact in the message.",
    "Ask a trusted person to read the message with you.",
  ];
  if (risk === "high") {
    return [
      ...common,
      "Do not send money, gift cards, or a processing fee.",
      "If you already shared a code or paid, contact your bank through its official channel and keep a copy of the message.",
    ];
  }
  if (risk === "medium") {
    return [
      ...common,
      "Wait and verify through an official channel before you reply or pay.",
    ];
  }
  return [
    "No strong warning signs were found in this paste, but stay cautious if the sender still asks for money or a secret code.",
    "If anything feels off, check with the organisation through a channel you already trust.",
  ];
}

function checkMessage(message) {
  const text = String(message || "").trim();
  const signs = RULES.filter((rule) => rule.test(text)).map((rule) => ({
    id: rule.id,
    label: rule.label,
    explain: rule.explain,
    weight: rule.weight,
  }));
  const score = Math.min(100, signs.reduce((sum, sign) => sum + sign.weight, 0));
  const risk = riskFromScore(score, signs.length);
  return {
    risk,
    score,
    signs,
    saferNextSteps: saferNextSteps(risk),
    summary:
      risk === "high"
        ? "Several warning signs are present. Treat this message as unsafe until you verify it independently."
        : risk === "medium"
          ? "Some warning signs are present. Pause and verify before you act."
          : "This paste does not show the usual scam warning signs checked here.",
  };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "Scam Message Checker", port: PORT, defensiveOnly: true });
});

app.get("/api/home", (_req, res) => {
  const store = loadStore();
  res.json({
    disclaimer: store.disclaimer,
    samples: store.samples,
    history: store.history.slice(0, 8),
  });
});

app.post("/api/check", (req, res) => {
  const message = String(req.body?.message || "").trim();
  if (!message) {
    return res.status(400).json({ error: "Paste a message to check." });
  }
  if (message.length > 4000) {
    return res.status(400).json({ error: "Keep the paste under 4000 characters." });
  }
  const result = checkMessage(message);
  const store = loadStore();
  store.history.unshift({
    id: `chk-${Date.now()}`,
    checkedAt: new Date().toISOString().slice(0, 19),
    risk: result.risk,
    preview: message.slice(0, 72) + (message.length > 72 ? "..." : ""),
    signCount: result.signs.length,
  });
  saveStore(store);
  res.json({ ...result, history: store.history.slice(0, 8) });
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED_PATH, STORE_PATH);
  const store = loadStore();
  res.json({
    disclaimer: store.disclaimer,
    samples: store.samples,
    history: store.history,
  });
});

app.listen(PORT, "0.0.0.0", () => {
  loadStore();
  console.log(`Scam Message Checker running at http://localhost:${PORT}`);
});
