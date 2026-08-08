import express from "express";
import fetch from "node-fetch";
import cheerio from "cheerio";

const app = express();
const PORT = process.env.PORT || 3000;

// מאפשר קריאות מהאתר שלך
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  next();
});

app.get("/search", async (req, res) => {
  const query = req.query.query;
  if (!query) return res.json({ error: "Missing query" });

  try {
    // חיפוש בגוגל
    const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    const html = await fetch(googleUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    }).then(r => r.text());

    const $ = cheerio.load(html);

    // תקציר
    const snippet =
      $("#rso .VwiC3b").first().text() ||
      $("meta[name='description']").attr("content") ||
      "לא נמצא מידע.";

    // תמונה
    const image =
      $("img").first().attr("src") ||
      null;

    // לינק
    const link =
      $("#rso a").first().attr("href") ||
      null;

    res.json({
      title: query,
      snippet,
      image,
      link
    });

  } catch (err) {
    res.json({ error: "Search failed", details: err.toString() });
  }
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
