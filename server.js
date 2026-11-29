const express = require("express");
const cors = require("cors");

const app = express();

function logger(req, res, next) {
  const time = new Date().toLocaleTimeString("ru-RU");
  console.log(`[${time}] ${req.method} ${req.url}`);
  next();
}

app.use(logger);
app.use(cors());
app.use(express.json());

const PORT = 3000;

app.use(cors());
app.use(express.json());

const lessons = [
  {
    id: 1,
    title: "Математика",
    type: "Лекция",
    teacher: "Иванов И.И.",
    room: "101",
    time: "09:00",
    endTime: "10:30",
    day: "Понедельник",
  },
  {
    id: 2,
    title: "Программирование",
    type: "Практика",
    teacher: "Петров П.П.",
    room: "203",
    time: "11:00",
    endTime: "12:30",
    day: "Понедельник",
  },
  {
    id: 3,
    title: "Базы данных",
    type: "Лабораторная",
    teacher: "Сидоров С.С.",
    room: "305",
    time: "09:00",
    endTime: "10:30",
    day: "Вторник",
  },
  {
    id: 4,
    title: "Веб-разработка",
    type: "Практика",
    teacher: "Кузнецов А.А.",
    room: "204",
    time: "11:00",
    endTime: "12:30",
    day: "Среда",
  },
  {
    id: 5,
    title: "Компьютерные сети",
    type: "Лекция",
    teacher: "Смирнов Д.Д.",
    room: "110",
    time: "13:00",
    endTime: "14:30",
    day: "Четверг",
  },
  {
    id: 6,
    title: "Операционные системы",
    type: "Лабораторная",
    teacher: "Волков В.В.",
    room: "220",
    time: "10:00",
    endTime: "11:30",
    day: "Пятница",
  },
];

const notes = [];

app.get("/api/lessons", (req, res) => {
  const { day } = req.query;

  const result = day ? lessons.filter((lesson) => lesson.day === day) : lessons;

  res.json(result);
});

app.get("/api/lessons/:id", (req, res) => {
  const id = Number(req.params.id);
  const lesson = lessons.find((item) => item.id === id);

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

  const { lessonId, text: noteText } = body;

  if (!Number.isInteger(lessonId)) {
    return res.status(400).json({
      error: "lessonId должен быть целым числом",
    });
  }

  const lesson = lessons.find((item) => item.id === lessonId);

  if (!lesson) {
    return res.status(404).json({
      error: "Занятие не найдено",
    });
  }

  if (typeof noteText !== "string" || !noteText.trim()) {
    return res.status(400).json({
      error: "Текст заметки обязателен",
    });
  }

  if (noteText.length > 500) {
    return res.status(400).json({
      error: "Текст заметки не должен превышать 500 символов",
    });
  }

  const note = {
    id: notes.length + 1,
    lessonId,
    text: noteText.trim(),
    createdAt: new Date().toISOString(),
  };

  notes.push(note);

  res.status(201).json(note);
});

app.get("/api/notes", (req, res) => {
  res.json(notes);
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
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
