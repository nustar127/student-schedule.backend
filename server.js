const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const lessons = [
  {
    id: 1,
    title: 'Математика',
    teacher: 'Иванов И.И.',
    room: '101',
    time: '09:00',
    day: 'Понедельник',
  },
  {
    id: 2,
    title: 'Программирование',
    teacher: 'Петров П.П.',
    room: '203',
    time: '11:00',
    day: 'Понедельник',
  },
  {
    id: 3,
    title: 'Базы данных',
    teacher: 'Сидоров С.С.',
    room: '305',
    time: '09:00',
    day: 'Вторник',
  },
  {
    id: 4,
    title: 'Веб-разработка',
    teacher: 'Кузнецов А.А.',
    room: '204',
    time: '11:00',
    day: 'Среда',
  },
  {
    id: 5,
    title: 'Компьютерные сети',
    teacher: 'Смирнов Д.Д.',
    room: '110',
    time: '13:00',
    day: 'Четверг',
  },
  {
    id: 6,
    title: 'Операционные системы',
    teacher: 'Волков В.В.',
    room: '220',
    time: '10:00',
    day: 'Пятница',
  },
];

const notes = [];

// GET /api/lessons?day=Понедельник
app.get('/api/lessons', (req, res) => {
  const { day } = req.query;

  const result = day
    ? lessons.filter((lesson) => lesson.day === day)
    : lessons;

  res.json(result);
});

// GET /api/lessons/:id
app.get('/api/lessons/:id', (req, res) => {
  const id = Number(req.params.id);
  const lesson = lessons.find((item) => item.id === id);

  if (!lesson) {
    return res.status(404).json({
      error: 'Занятие не найдено',
    });
  }

  res.json(lesson);
});

// POST /api/notes
app.post('/api/notes', (req, res) => {
  const { lessonId, text } = req.body;

  if (!Number.isInteger(lessonId)) {
    return res.status(400).json({
      error: 'lessonId должен быть целым числом',
    });
  }

  const lesson = lessons.find((item) => item.id === lessonId);

  if (!lesson) {
    return res.status(404).json({
      error: 'Занятие не найдено',
    });
  }

  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({
      error: 'Текст заметки обязателен',
    });
  }

  if (text.length > 500) {
    return res.status(400).json({
      error: 'Текст заметки не должен превышать 500 символов',
    });
  }

  const note = {
    id: notes.length + 1,
    lessonId,
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };

  notes.push(note);

  res.status(201).json(note);
});

// GET /api/notes
app.get('/api/notes', (req, res) => {
  res.json(notes);
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});