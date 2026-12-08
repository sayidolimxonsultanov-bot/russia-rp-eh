const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "30kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/apply", async (req, res) => {
  const { roblox, discord, position, experience, about } = req.body || {};
  if (![roblox, discord, position, experience, about].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ ok: false, message: "Заполните все поля." });
  }
  if ([roblox, discord, position, experience, about].some(v => v.length > 1000)) {
    return res.status(400).json({ ok: false, message: "Слишком длинный текст в одном из полей." });
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) {
    return res.status(503).json({
      ok: false,
      message: "Приём заявок ещё не подключён. Администратор должен добавить DISCORD_WEBHOOK_URL в настройках Render."
    });
  }

  const payload = {
    username: "Russia RP | EH — заявки",
    allowed_mentions: { parse: [] },
    embeds: [{
      title: "Новая заявка на проект",
      color: 15158332,
      fields: [
        { name: "Roblox", value: roblox.trim(), inline: true },
        { name: "Discord", value: discord.trim(), inline: true },
        { name: "Должность", value: position.trim(), inline: true },
        { name: "Опыт", value: experience.trim() },
        { name: "О себе", value: about.trim() }
      ],
      timestamp: new Date().toISOString(),
      footer: { text: "Russia RP | EH" }
    }]
  };

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`Discord returned ${response.status}`);
    return res.json({ ok: true, message: "Заявка отправлена! Спасибо за интерес к проекту." });
  } catch (err) {
    console.error("Application delivery failed:", err.message);
    return res.status(502).json({ ok: false, message: "Не удалось отправить заявку. Попробуйте позже." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`Russia RP | EH site listening on ${PORT}`));
