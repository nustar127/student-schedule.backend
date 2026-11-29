const express = require("express");
const cors = require("cors");
const { db } = require("./db");

const app = express();
const PORT = 3000;

function logger(req, res, next) {
  const time = new Date().toLocaleTimeString("ru-RU");
  console.log(`[${time}] ${req.method} ${req.url}`);
  next();
}

app.use(logger);
app.use(cors());
app.use(express.json());

function findLesson(id) {
  return db
    .prepare(
      `
    SELECT
      id,
      title,
      type,
      teacher,
      room,
      time,
      end_time AS endTime,
      day
    FROM lessons
    WHERE id = ?
  `,
    )
    .get(id);
}

function findNote(id) {
  return db
    .prepare(
      `
    SELECT
      n.id,
      n.lesson_id AS lessonId,
      n.text,
      n.created_at AS createdAt
    FROM notes n
    JOIN lessons l ON l.id = n.lesson_id
    WHERE n.id = ?
  `,
    )
    .get(id);
}

app.get("/api/lessons", (req, res) => {
  const day = String(req.query.day ?? "").trim();

  const lessons = day
    ? db
        .prepare(
          `
        SELECT
          id,
          title,
          type,
          teacher,
          room,
          time,
          end_time AS endTime,
          day
        FROM lessons
        WHERE day = ?
        ORDER BY id
      `,
        )
        .all(day)
    : db
        .prepare(
          `
        SELECT
          id,
          title,
          type,
          teacher,
          room,
          time,
          end_time AS endTime,
          day
        FROM lessons
        ORDER BY id
      `,
        )
        .all();

  res.json(lessons);
});

app.get("/api/lessons/:id", (req, res) => {
  const lesson = findLesson(Number(req.params.id));

  if (!lesson) {
    return res.status(404).json({
      error: "Занятие не найдено",
    });
  }

  res.json(lesson);
});

app.post("/api/notes", (req, res) => {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Тело запроса должно быть JSON-объектом",
    });
  }

  const { lessonId, text, author } = body;

  if (!Number.isInteger(lessonId)) {
    return res.status(400).json({
      error: "lessonId должен быть целым числом",
    });
  }

  const lesson = db
    .prepare("SELECT id FROM lessons WHERE id = ?")
    .get(lessonId);

  if (!lesson) {
    return res.status(404).json({
      error: "Занятие не найдено",
    });
  }

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      error: "Текст заметки обязателен",
    });
  }

  if (text.length > 500) {
    return res.status(400).json({
      error: "Текст заметки не должен превышать 500 символов",
    });
  }

  const noteAuthor =
    typeof author === "string" && author.trim() ? author.trim() : "гость";

  try {
    const result = db
      .prepare(
        `
      INSERT INTO notes (lesson_id, text, author)
      VALUES (?, ?, ?)
    `,
      )
      .run(lessonId, text.trim(), noteAuthor);

    res.status(201).json(findNote(result.lastInsertRowid));
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Не удалось создать заметку",
    });
  }
});

app.get("/api/notes", (req, res) => {
  const notes = db
    .prepare(
      `
    SELECT
      n.id,
      n.lesson_id AS lessonId,
      l.title AS lessonTitle,
      n.text,
      n.created_at AS createdAt
    FROM notes n
    JOIN lessons l ON l.id = n.lesson_id
    ORDER BY n.id DESC
  `,
    )
    .all();

  res.json(notes);
});

app.get("/api/notes/stats", (req, res) => {
  const stats = db
    .prepare(
      `
    SELECT
      l.title AS subject,
      COUNT(n.id) AS notesCount
    FROM lessons l
    LEFT JOIN notes n ON n.lesson_id = l.id
    GROUP BY l.id
    ORDER BY notesCount DESC, l.id
  `,
    )
    .all();

  res.json(stats);
});

app.patch("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);

  const note = db
    .prepare(
      `
    SELECT *
    FROM notes
    WHERE id = ?
  `,
    )
    .get(id);

  if (!note) {
    return res.status(404).json({
      error: "Заметка не найдена",
    });
  }

  const { text, author } = req.body ?? {};

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      error: "Текст заметки обязателен",
    });
  }

  if (text.length > 500) {
    return res.status(400).json({
      error: "Текст заметки не должен превышать 500 символов",
    });
  }

  if (typeof author !== "string" || author.trim() !== note.author) {
    return res.status(403).json({
      error: "Это чужая заметка",
    });
  }

  if (text.trim() === note.text) {
    return res.status(409).json({
      error: "Текст заметки не изменился",
    });
  }

  db.prepare(
    `
    UPDATE notes
    SET text = ?
    WHERE id = ?
  `,
  ).run(text.trim(), id);

  res.json(findNote(id));
});

app.use((req, res) => {
  res.status(404).json({
    error: `Маршрут ${req.method} ${req.url} не найден`,
  });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Тело запроса — некорректный JSON",
    });
  }

  console.error(err);

  res.status(500).json({
    error: "Внутренняя ошибка сервера",
  });
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});
