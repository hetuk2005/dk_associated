import "../server/config.js";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { readStore, writeStore } from "../server/data/store.js";
import { generateAssistantResponse } from "../server/services/legalAssistantEngine.js";
import { intakeRouter } from "../server/routes/intake.js";
import { flushEmailOutbox } from "../server/services/emailNotifications.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json({ limit: "64kb" }));
app.use("/api", intakeRouter);

// Health Check
app.get("/api/health", (_req, res) => {
  const liveProvider = process.env.GEMINI_API_KEY
    ? "gemini-live"
    : process.env.OPENAI_API_KEY
      ? "openai-live"
      : "dk-legal-engine";
  res.json({
    success: true,
    status: "ok",
    firm: "DK Associated",
    aiEngine: liveProvider,
  });
});

// AI Legal Assistant Bot Endpoint
app.post("/api/assistant/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    const history = Array.isArray(req.body?.history) ? req.body.history : [];
    const userMeta = req.body?.userMeta || null;

    if (!message) {
      return res.status(500).json({
        success: false,
        message: "Please enter a legal question or message.",
      });
    }

    const store = readStore();
    const result = await generateAssistantResponse({ message, history, store });

    // Persist chat log entry cleanly
    store.assistantChats = [
      {
        _id: `chat-${Date.now()}`,
        userName: userMeta?.clientName || "Visitor",
        phone: userMeta?.phone || "",
        message,
        engine: result.engine,
        createdAt: new Date().toISOString(),
      },
      ...(store.assistantChats || []).slice(0, 99),
    ];
    writeStore(store);

    return res.json({
      success: true,
      data: {
        reply: result.reply,
        recommendedAdvocates: result.recommendedAdvocates.map((a) => ({
          _id: a._id,
          name: a.name,
          designation: a.designation,
          phone: a.phone,
          photo: a.photo,
          initials: a.initials,
          city: a.city,
          consultationFee: a.consultationFee,
          practiceAreas: a.practiceAreas,
          slots: a.slots,
        })),
        suggestions: result.suggestions,
        engine: result.engine,
      },
    });
  } catch (err) {
    console.error("Assistant chat error:", err);
    return res.status(500).json({
      success: false,
      message: "Assistant is temporarily busy. Please call +91 70522 22205.",
    });
  }

  // Practice Areas
  app.get("/api/practice-areas", (_req, res) => {
    const store = readStore();
    res.json({ success: true, data: store.practiceAreas });
  });

  // Advocates Directory with filtering & sorting
  app.get("/api/advocates", (req, res) => {
    const { city, practiceArea, court, language, search, sortBy } = req.query;
    let list = [...store.advocates];

    if (city && city !== "All" && city !== "Pan-India") {
      list = list.filter(
        (a) => a.city.toLowerCase() === String(city).toLowerCase(),
      );
    }
    if (practiceArea && practiceArea !== "All") {
      const target = String(practiceArea).toLowerCase();
      list = list.filter(
        (a) =>
          a.practiceAreas.some((p) => p.toLowerCase().includes(target)) ||
          (a.expertiseList || []).some((e) => e.toLowerCase().includes(target)),
      );
    }
    if (court && court !== "All") {
      const target = String(court).toLowerCase();
      list = list.filter((a) =>
        a.courts.some((c) => c.toLowerCase().includes(target)),
      );
    }
    if (language && language !== "All") {
      const target = String(language).toLowerCase();
      list = list.filter((a) =>
        a.languages.some((l) => l.toLowerCase() === target),
      );
    }
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.designation.toLowerCase().includes(q) ||
          a.practiceAreas.some((p) => p.toLowerCase().includes(q)) ||
          (a.expertiseList || []).some((e) => e.toLowerCase().includes(q)) ||
          a.courts.some((c) => c.toLowerCase().includes(q)),
      );
    }

    if (sortBy === "experience") {
      list.sort((a, b) => b.experienceYears - a.experienceYears);
    } else if (sortBy === "fee_asc") {
      list.sort((a, b) => a.consultationFee - b.consultationFee);
    } else {
      list.sort((a, b) => b.rating - a.rating);
    }

    res.json({ success: true, data: list });
  });

  // Fixed-Fee Packages
  app.get("/api/packages", (req, res) => {
    const { category } = req.query;
    const store = readStore();
    const list =
      category && category !== "All"
        ? store.packages.filter((p) => p.category === category)
        : store.packages;
    res.json({ success: true, data: list });
  });

  // Public Q&A Forum
  app.get("/api/questions", (req, res) => {
    const { category } = req.query;
    const list =
      category && category !== "All"
        ? store.questions.filter((q) => q.category === category)
        : store.questions;
    res.json({ success: true, data: list });
  });

  app.post("/api/questions", (req, res) => {
    const payload = req.body || {};
    if (!String(payload.title || "").trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Question text is required." });
    }

    const store = readStore();
    const newQuestion = {
      _id: `q-${Date.now()}`,
      title: String(payload.title).trim(),
      category: payload.category || "General Legal",
      city: payload.city || "Lucknow",
      askedBy: payload.anonymous
        ? "Anonymous Client"
        : payload.name || "Client",
      createdAt: new Date().toISOString().slice(0, 10),
      status: "Pending Advocate Review",
      answeredBy: null,
      answer:
        "Your query has been logged with the DK Associated Advocate Panel. Initial preliminary guidance will be posted and emailed within 12 working hours.",
    };
    store.questions = [newQuestion, ...store.questions];
    writeStore(store);
    res
      .status(201)
      .json({
        success: true,
        data: newQuestion,
        message: "Question submitted successfully.",
      });
  });

  // Legal Guides
  app.get("/api/guides", (req, res) => {
    const { search } = req.query;
    const store = readStore();
    const q = search.trim().toLowerCase();
    const list = q
      ? store.guides.filter(
          (g) =>
            g.title.toLowerCase().includes(q) ||
            g.category.toLowerCase().includes(q) ||
            g.statuteTag.toLowerCase().includes(q),
        )
      : store.guides;
    res.json({ success: true, data: list });
  });

  // Case Tracking & Submission
  app.get("/api/cases/recent-ids", (_req, res) => {
    const store = readStore();
    res.json({
      success: true,
      data: store.cases
        .slice(0, 4)
        .map((c) => ({ caseId: c.caseId, title: c.title })),
    });
  });

  app.get("/api/cases/:caseId", (req, res) => {
    const store = readStore();
    const normalized = decodeURIComponent(req.params.caseId || "")
      .trim()
      .toUpperCase();
    const found = store.cases.find(
      (c) => c.caseId.toUpperCase() === normalized,
    );
    if (!found) {
      return res.status(404).json({
        success: false,
        message: `No case found with Reference ID "${normalized}". Try DK-2026-8412 or DK-2026-7904.`,
      });
    }
    res.json({ success: true, data: found });
  });

  // Safe global error handler
  app.use("/api", (_req, res) =>
    res
      .status(404)
      .json({ success: false, message: "API endpoint not found." }),
  );

  // Static files
  const distribution = fileURLToPath(new URL("../dist/", import.meta.url));
  app.use(express.static(distribution));
  app.get("*", (_req, res) => {
    const entry = path.join(distribution, "index.html");
    if (!fs.existsSync(entry))
      return res
        .status(404)
        .send("Build the frontend with npm run build, or use npm run dev.");
    res.sendFile(entry);
  });

  // Global error handler
  app.use((err, _req, res, _next) => {
    console.error("Unhandled API Error:", err);
    res.status(err.status === 400 ? 400 : 500).json({
      success: false,
      message:
        err.status === 400
          ? "Invalid request body."
          : "Unable to save your request. Please try again or call the chambers desk.",
    });
  });

  const retryTimer = setInterval(() => {
    flushEmailOutbox().catch(() =>
      console.error("Email queue temporarily unavailable."),
    );
  }, 60000);
  retryTimer.unref();

  flushEmailOutbox({ retryConfiguration: true }).catch(() =>
    console.error("Email queue temporarily unavailable."),
  );

  app.listen(PORT, () => {
    console.log(
      `DK Associated Backend API running on http://localhost:${PORT}`,
    );
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)
      console.warn(
        "Email is not configured: run npm run email:setup; enter the API key in server/.env; restart the server.",
      );
  });
});
