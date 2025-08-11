import express from "express";
import shortid from "shortid";
import Url from "../models/Url.js";

const router = express.Router();

// POST /shorten → Create shortened URL
router.post("/shorten", async (req, res) => {
  const { longUrl } = req.body;

  try {
    const shortCode = shortid.generate();
    const shortUrl = `${process.env.BASE_URL}/${shortCode}`;

    // Check if long URL already exists
    let url = await Url.findOne({ longUrl });
    if (url) {
      return res.json(url); // Return existing
    }

    // Save new URL
    url = new Url({
      longUrl,
      shortUrl,
      shortCode,
    });

    await url.save();
    res.json(url);

  } catch (err) {
    console.error("❌ Error in POST /shorten:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /:shortCode → Redirect to original
router.get("/:shortCode", async (req, res) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.shortCode });

    if (url) {
      return res.redirect(url.longUrl);
    } else {
      return res.status(404).json({ error: "No URL found" });
    }
  } catch (err) {
    console.error("❌ Error in GET /:shortCode:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
