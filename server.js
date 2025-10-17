import express from "express";
import axios from "axios";
import * as cheerio from "cheerio";
import cors from "cors";

const app = express();
app.use(cors());

app.get("/preview", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "Missing URL" });

  try {
    const { data } = await axios.get(url, { timeout: 10000 });
    const $ = cheerio.load(data);

    const getMeta = (property) =>
      $(`meta[property='${property}']`).attr("content") ||
      $(`meta[name='${property}']`).attr("content");

    const preview = {
      title: getMeta("og:title") || $("title").text(),
      description: getMeta("og:description") || "",
      image: getMeta("og:image") || "",
      url: getMeta("og:url") || url,
    };

    res.json(preview);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch metadata" });
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));