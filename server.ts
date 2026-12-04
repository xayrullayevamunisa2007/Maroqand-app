import crypto from 'node:crypto';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { readSlmsStore, writeSlmsStore } from './server/slmsStore.ts';
import { readUstozStore, writeUstozStore } from './server/ustozStore.ts';
import type {
  AvatarLesson,
  GeminiVoiceName,
  HandRaiseLog,
  LessonLevel,
  LessonStep,
  TeachingTone,
  WhiteboardVisualType,
} from './src/types/ustoz.ts';
import {
  calculateTimeSavedMetrics,
  estimateStepDurationSeconds,
  estimateTraditionalFilmingMinutes,
  validateHandRaiseInput,
  validateTeacherStudioInput,
} from './src/utils/lessonEngine.ts';
import {
  validateAssignmentSubmission,
  validateLoginCredentials,
} from './src/utils/slmsMetrics.ts';

const PORT = Number(process.env.PORT ?? 3000);
const VALID_VOICES: GeminiVoiceName[] = ['Charon', 'Kore', 'Puck', 'Fenrir', 'Zephyr'];
const VALID_LEVELS: LessonLevel[] = ['Boshlang‘ich', 'O‘rta', 'Pro / Universitet'];
const VALID_VISUALS: WhiteboardVisualType[] = ['formula', 'code', 'diagram', 'comparison'];

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function createTtsGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const aiClient = createGeminiClient();
const ttsAiClient = createTtsGeminiClient();

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'API kaliti yaroqsiz yoki sozlanmagan. Settings > Secrets bo‘limidan tekshiring.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'So‘rovlar limiti vaqtincha tugadi. Birozdan so‘ng qayta urinib ko‘ring.',
    };
  }
  return {
    status: 502,
    message: 'Xizmatda vaqtinchalik xatolik yuz berdi. Qayta urinib ko‘ring.',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  // UniCore Smart LMS Endpoints
  app.post('/api/slms/login', (req, res) => {
    const body = req.body ?? {};
    const mode = body.mode === 'hemis' ? 'hemis' : 'id';
    const lang = body.lang === 'en' || body.lang === 'ru' ? body.lang : 'uz';
    const studentId = typeof body.studentId === 'string' ? body.studentId.trim() : '';
    const password = typeof body.password === 'string' ? body.password.trim() : '';
    const hemisCode = typeof body.hemisCode === 'string' ? body.hemisCode.trim() : '';

    if (body.demo === true) {
      const store = readSlmsStore();
      res.json({ ok: true, student: store.student });
      return;
    }

    const validation = validateLoginCredentials({ mode, studentId, password, hemisCode }, lang);
    if (!validation.valid) {
      res.status(400).json({ error: 'Kirish ma’lumotlarini tekshiring.', errors: validation.errors });
      return;
    }

    const store = readSlmsStore();
    const updatedStudent = {
      ...store.student,
      studentCode: mode === 'id' ? studentId.toUpperCase() : store.student.studentCode,
      hemisId: mode === 'hemis' ? hemisCode : store.student.hemisId,
    };
    res.json({ ok: true, student: updatedStudent });
  });

  app.get('/api/slms/bootstrap', (_req, res) => {
    const store = readSlmsStore();
    res.json(store);
  });

  app.post('/api/slms/courses/:courseId/modules/:moduleId/toggle', (req, res) => {
    const courseId = String(req.params.courseId || '').trim();
    const moduleId = String(req.params.moduleId || '').trim();
    const store = readSlmsStore();
    const course = store.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(404).json({ error: 'Fan topilmadi.' });
      return;
    }
    const mod = course.modules.find((m) => m.id === moduleId);
    if (!mod) {
      res.status(404).json({ error: 'O‘quv moduli topilmadi.' });
      return;
    }
    mod.completed = !mod.completed;
    writeSlmsStore(store);
    res.json({ course, courses: store.courses });
  });

  app.post('/api/slms/courses/:courseId/modules/:moduleId/quiz', (req, res) => {
    const courseId = String(req.params.courseId || '').trim();
    const moduleId = String(req.params.moduleId || '').trim();
    const selectedIndex = Number(req.body?.selectedIndex);

    const store = readSlmsStore();
    const course = store.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(404).json({ error: 'Fan topilmadi.' });
      return;
    }
    const mod = course.modules.find((m) => m.id === moduleId);
    if (!mod || !mod.quiz) {
      res.status(404).json({ error: 'Modul testi topilmadi.' });
      return;
    }
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= mod.quiz.options.length) {
      res.status(400).json({ error: 'To‘g‘ri javob variantini tanlang.' });
      return;
    }
    mod.quiz.answeredIndex = selectedIndex;
    if (selectedIndex === mod.quiz.correctIndex) {
      mod.completed = true;
    }
    writeSlmsStore(store);
    res.json({
      correct: selectedIndex === mod.quiz.correctIndex,
      course,
      courses: store.courses,
    });
  });

  app.post('/api/slms/assignments/:assignmentId/submit', (req, res) => {
    const assignmentId = String(req.params.assignmentId || '').trim();
    const body = req.body ?? {};
    const lang = body.lang === 'en' || body.lang === 'ru' ? body.lang : 'uz';
    const submissionText =
      typeof body.submissionText === 'string' ? body.submissionText.trim().slice(0, 2000) : '';
    const submissionUrl =
      typeof body.submissionUrl === 'string' ? body.submissionUrl.trim().slice(0, 400) : '';
    const fileName =
      typeof body.fileName === 'string' ? body.fileName.trim().slice(0, 120) : '';

    const validation = validateAssignmentSubmission(
      {
        submissionText,
        submissionUrl,
        fileName,
      },
      lang
    );
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const store = readSlmsStore();
    const assignment = store.assignments.find((a) => a.id === assignmentId);
    if (!assignment) {
      res.status(404).json({ error: 'Topshiriq topilmadi.' });
      return;
    }

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    assignment.status = 'Topshirilgan';
    assignment.submissionText = submissionText || undefined;
    assignment.submissionUrl = submissionUrl || undefined;
    assignment.fileName = fileName || undefined;
    assignment.submittedAt = formattedDate;

    writeSlmsStore(store);
    res.json({ assignment, assignments: store.assignments });
  });

  app.post('/api/slms/activity/events/:eventId/action', (req, res) => {
    const eventId = String(req.params.eventId || '').trim();
    const action = req.body?.action === 'checkin' ? 'checkin' : 'toggle-register';
    const store = readSlmsStore();
    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      res.status(404).json({ error: 'Tadbir topilmadi.' });
      return;
    }

    if (action === 'checkin') {
      event.registered = true;
      event.attended = !event.attended;
    } else {
      event.registered = !event.registered;
      if (!event.registered) {
        event.attended = false;
      }
    }

    writeSlmsStore(store);
    res.json({ event, events: store.events });
  });

  app.post('/api/slms/activity/electives/:electiveId/action', (req, res) => {
    const electiveId = String(req.params.electiveId || '').trim();
    const action = req.body?.action === 'advance' ? 'advance' : 'toggle-enroll';
    const store = readSlmsStore();
    const elective = store.electives.find((c) => c.id === electiveId);
    if (!elective) {
      res.status(404).json({ error: 'Qo‘shimcha fan topilmadi.' });
      return;
    }

    if (action === 'advance') {
      elective.enrolled = true;
      if (elective.completedLessons < elective.totalLessons) {
        elective.completedLessons += 1;
      }
    } else {
      elective.enrolled = !elective.enrolled;
      if (elective.enrolled && elective.completedLessons === 0) {
        elective.completedLessons = 1;
      }
    }

    writeSlmsStore(store);
    res.json({ elective, electives: store.electives });
  });

  app.post('/api/slms/activity/clubs/:clubId/toggle', (req, res) => {
    const clubId = String(req.params.clubId || '').trim();
    const store = readSlmsStore();
    const club = store.clubs.find((c) => c.id === clubId);
    if (!club) {
      res.status(404).json({ error: 'Klub topilmadi.' });
      return;
    }

    club.joined = !club.joined;
    club.memberCount = Math.max(1, club.memberCount + (club.joined ? 1 : -1));

    writeSlmsStore(store);
    res.json({ club, clubs: store.clubs });
  });

  app.get('/api/ustoz/bootstrap', (_req, res) => {
    const store = readUstozStore();
    res.json({
      avatars: store.avatars,
      lessons: store.lessons,
      metrics: calculateTimeSavedMetrics(store.lessons),
    });
  });

  // Zero-Shoot Teacher Studio: compile raw lecture notes into a multi-modal avatar lesson
  app.post('/api/lessons/generate', async (req, res) => {
    const body = req.body ?? {};
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 140) : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : '';
    const sourceNotes =
      typeof body.sourceNotes === 'string' ? body.sourceNotes.trim().slice(0, 4000) : '';
    const avatarId = typeof body.avatarId === 'string' ? body.avatarId.trim() : '';
    const customAvatarName =
      typeof body.customAvatarName === 'string' ? body.customAvatarName.trim().slice(0, 80) : '';
    const level: LessonLevel = VALID_LEVELS.includes(body.level) ? body.level : 'O‘rta';
    const teachingTone: TeachingTone =
      typeof body.teachingTone === 'string' && body.teachingTone.trim()
        ? (body.teachingTone.trim() as TeachingTone)
        : 'Sodda va misollar bilan';

    const validation = validateTeacherStudioInput({
      title,
      subject,
      sourceNotes,
      avatarId,
      teachingTone,
    });
    if (!validation.valid) {
      res.status(400).json({ error: 'Ma’lumotlarni to‘liq kiriting.', errors: validation.errors });
      return;
    }

    const store = readUstozStore();
    const avatar = store.avatars.find((a) => a.id === avatarId);
    if (!avatar) {
      res.status(404).json({ error: 'Tanlangan o‘qituvchi avatari topilmadi.' });
      return;
    }

    const client = aiClient ?? createGeminiClient();
    if (!client) {
      res.status(503).json({
        error:
          'API kaliti sozlanmagan. Yangi avatar dars yaratish uchun Settings > Secrets bo‘limiga kalit kiriting.',
      });
      return;
    }

    const startedAt = Date.now();
    try {
      const prompt = [
        `Siz O‘zbekistondagi ${customAvatarName || avatar.name} (${avatar.role}) ismli AI ustoz avatari dars tuzuvchisiz.`,
        `Dars mavzusi: "${title}"`,
        `Fan: "${subject}", Daraja: "${level}", O‘qitish uslubi: "${teachingTone}".`,
        `O‘qituvchining xom konspekti / dars rejasi:\n"""\n${sourceNotes}\n"""`,
        `Vazifa: Ushbu konspektdan o‘quvchiga jonli doska bilan sinxron o‘tiladigan 3 ta aniq bosqichli dars yarating.`,
        `Har bir bosqich uchun:`,
        `- spokenScript: o‘qituvchi avatar kameraga qarab jonli gapiradigan tabiiy, iliq va tushunarli o‘zbek tilidagi nutq (35-65 so‘z).`,
        `- whiteboardType: "formula", "code", "diagram" yoki "comparison" dan biri.`,
        `- whiteboardTitle: doskadagi qisqa sarlavha.`,
        `- whiteboardLines: doskada ko‘rinadigan 3-5 ta aniq satr (kod, formula qadamlari yoki taqqoslash).`,
        `- formulaExpression: agar formula yoki diagramma bo‘lsa qisqa ifoda.`,
        `- checkpointQuestion: birinchi 2 bosqichdan kamida bittasida talabani tekshiruvchi 3 variantli savol.`,
      ].join('\n');

      const response = await client.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Faqat toza va tabiiy o‘zbek tilida javob bering. Javobni qat’iy JSON schema bo‘yicha qaytaring.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    spokenScript: { type: Type.STRING },
                    whiteboardType: { type: Type.STRING },
                    whiteboardTitle: { type: Type.STRING },
                    whiteboardLines: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    formulaExpression: { type: Type.STRING },
                    checkpointQuestion: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        options: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                        },
                        correctIndex: { type: Type.INTEGER },
                        explanation: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      const parsed = JSON.parse(rawJson) as {
        steps?: Array<{
          title?: string;
          spokenScript?: string;
          whiteboardType?: string;
          whiteboardTitle?: string;
          whiteboardLines?: string[];
          formulaExpression?: string;
          checkpointQuestion?: {
            question?: string;
            options?: string[];
            correctIndex?: number;
            explanation?: string;
          };
        }>;
      };

      const rawSteps = Array.isArray(parsed.steps) ? parsed.steps.slice(0, 5) : [];
      if (rawSteps.length === 0) {
        res.status(502).json({ error: 'Dars bosqichlarini shakllantirib bo‘lmadi. Qayta urinib ko‘ring.' });
        return;
      }

      const steps: LessonStep[] = rawSteps.map((st, idx) => {
        const spokenScript =
          typeof st.spokenScript === 'string' && st.spokenScript.trim()
            ? st.spokenScript.trim()
            : `${title} mavzusining ${idx + 1}-bosqichini ko‘rib chiqamiz.`;
        const wbType = VALID_VISUALS.includes(st.whiteboardType as WhiteboardVisualType)
          ? (st.whiteboardType as WhiteboardVisualType)
          : 'diagram';
        const lines =
          Array.isArray(st.whiteboardLines) && st.whiteboardLines.length > 0
            ? st.whiteboardLines.map((l) => String(l).trim()).filter(Boolean).slice(0, 8)
            : [title];

        const cq = st.checkpointQuestion;
        const validQuiz =
          cq &&
          typeof cq.question === 'string' &&
          cq.question.trim() &&
          Array.isArray(cq.options) &&
          cq.options.length >= 2
            ? {
                question: cq.question.trim(),
                options: cq.options.map((o) => String(o).trim()).slice(0, 4),
                correctIndex: Math.max(
                  0,
                  Math.min(
                    cq.options.length - 1,
                    Number.isFinite(cq.correctIndex) ? Number(cq.correctIndex) : 0
                  )
                ),
                explanation:
                  typeof cq.explanation === 'string' && cq.explanation.trim()
                    ? cq.explanation.trim()
                    : 'Doskadagi asosiy qoida bilan solishtiring.',
              }
            : undefined;

        return {
          id: `step-${crypto.randomBytes(3).toString('hex')}`,
          index: idx,
          title:
            typeof st.title === 'string' && st.title.trim()
              ? st.title.trim()
              : `${idx + 1}. Asosiy tushuncha`,
          durationSeconds: estimateStepDurationSeconds(spokenScript),
          spokenScript,
          whiteboardType: wbType,
          whiteboardTitle:
            typeof st.whiteboardTitle === 'string' && st.whiteboardTitle.trim()
              ? st.whiteboardTitle.trim()
              : 'Interaktiv doska',
          whiteboardLines: lines,
          formulaExpression:
            typeof st.formulaExpression === 'string' && st.formulaExpression.trim()
              ? st.formulaExpression.trim()
              : undefined,
          checkpointQuestion: validQuiz,
          hotspotQuestionCount: 0,
        };
      });

      const elapsedSec = Math.max(4, Math.round((Date.now() - startedAt) / 1000));
      const nowIso = new Date().toISOString();

      const newLesson: AvatarLesson = {
        id: `lesson-${crypto.randomBytes(3).toString('hex')}`,
        title,
        subject,
        level,
        avatarId: avatar.id,
        customAvatarName: customAvatarName || undefined,
        teachingTone,
        version: 1,
        traditionalFilmingMinutes: estimateTraditionalFilmingMinutes(steps),
        aiGenerationSeconds: elapsedSec,
        sourceNotes,
        steps,
        handRaises: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      store.lessons.unshift(newLesson);
      writeUstozStore(store);

      res.status(201).json({
        lesson: newLesson,
        metrics: calculateTimeSavedMetrics(store.lessons),
      });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 1-Click Syllabus Patching (Zero-Reshoot script/whiteboard update)
  app.patch('/api/lessons/:id/steps/:stepId', (req, res) => {
    const lessonId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const stepId = typeof req.params.stepId === 'string' ? req.params.stepId.trim() : '';
    const body = req.body ?? {};

    const store = readUstozStore();
    const lesson = store.lessons.find((l) => l.id === lessonId);
    if (!lesson) {
      res.status(404).json({ error: 'Dars topilmadi.' });
      return;
    }

    const step = lesson.steps.find((s) => s.id === stepId);
    if (!step) {
      res.status(404).json({ error: 'Dars bosqichi topilmadi.' });
      return;
    }

    const nextScript = typeof body.spokenScript === 'string' ? body.spokenScript.trim() : '';
    if (nextScript.length < 10) {
      res.status(400).json({ error: 'Nutq matni kamida 10 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }

    step.spokenScript = nextScript.slice(0, 1200);
    step.durationSeconds = estimateStepDurationSeconds(step.spokenScript);

    if (typeof body.title === 'string' && body.title.trim().length >= 3) {
      step.title = body.title.trim().slice(0, 140);
    }
    if (Array.isArray(body.whiteboardLines)) {
      const cleanedLines = body.whiteboardLines
        .map((line: unknown) => String(line).trim())
        .filter(Boolean)
        .slice(0, 10);
      if (cleanedLines.length > 0) {
        step.whiteboardLines = cleanedLines;
      }
    }

    lesson.version += 1;
    lesson.updatedAt = new Date().toISOString();
    writeUstozStore(store);

    res.json({
      lesson,
      metrics: calculateTimeSavedMetrics(store.lessons),
    });
  });

  // Live "Qo‘l ko‘tarib so‘rash" (Pause-and-Ask AI Ustoz Avatar)
  app.post('/api/classroom/ask', async (req, res) => {
    const body = req.body ?? {};
    const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim() : '';
    const stepId = typeof body.stepId === 'string' ? body.stepId.trim() : '';
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 60) : '';
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 400) : '';

    const validation = validateHandRaiseInput({ studentName, question });
    if (!validation.valid) {
      res.status(400).json({ error: 'Savol ma’lumotlarini tekshiring.', errors: validation.errors });
      return;
    }

    const store = readUstozStore();
    const lesson = store.lessons.find((l) => l.id === lessonId);
    if (!lesson) {
      res.status(404).json({ error: 'Dars topilmadi.' });
      return;
    }
    const step = lesson.steps.find((s) => s.id === stepId);
    if (!step) {
      res.status(404).json({ error: 'Dars bosqichi topilmadi.' });
      return;
    }
    const avatar = store.avatars.find((a) => a.id === lesson.avatarId) ?? store.avatars[0];

    const client = aiClient ?? createGeminiClient();
    if (!client) {
      res.status(503).json({
        error:
          'API kaliti sozlanmagan. Jonli ustoz javobini olish uchun Settings > Secrets bo‘limiga kalit kiriting.',
      });
      return;
    }

    try {
      const teacherName = lesson.customAvatarName || avatar.name;
      const response = await client.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          `Siz "${teacherName}" (${avatar.role}) AI ustoz avatari sifatida dars o‘tyapsiz.`,
          `O‘qitish uslubingiz: ${lesson.teachingTone}.`,
          `Hozirgi dars: "${lesson.title}", hozirgi bosqich: "${step.title}".`,
          `Doskada hozir ko‘rinib turgan matn:\n${step.whiteboardLines.join('\n')}`,
          `Talaba (${studentName}) darsni to‘xtatib qo‘l ko‘tardi va so‘radi: "${question}"`,
          `Qisqa, aniq, misolli javob va doskaga qo‘yiladigan 1 qatorli eslatma yozing.`,
        ].join('\n\n'),
        config: {
          systemInstruction:
            'Faqat tabiiy, do‘stona va aniq o‘zbek tilida javob bering. Javob 2-4 gapdan oshmasin.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              avatarAnswer: { type: Type.STRING },
              whiteboardSnippet: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        avatarAnswer?: string;
        whiteboardSnippet?: string;
      };

      const avatarAnswer =
        typeof parsed.avatarAnswer === 'string' && parsed.avatarAnswer.trim()
          ? parsed.avatarAnswer.trim()
          : 'Ajoyib savol! Keling shu joyini doskadagi qadam bilan birga qayta ko‘rib chiqamiz.';
      const whiteboardSnippet =
        typeof parsed.whiteboardSnippet === 'string' && parsed.whiteboardSnippet.trim()
          ? parsed.whiteboardSnippet.trim()
          : step.formulaExpression || step.whiteboardLines[0] || step.title;

      const handRaise: HandRaiseLog = {
        id: `hr-${crypto.randomBytes(3).toString('hex')}`,
        lessonId: lesson.id,
        stepId: step.id,
        stepTitle: step.title,
        studentName,
        question,
        avatarAnswer,
        whiteboardSnippet,
        createdAt: new Date().toISOString(),
      };

      step.hotspotQuestionCount += 1;
      lesson.handRaises.unshift(handRaise);
      lesson.updatedAt = new Date().toISOString();
      writeUstozStore(store);

      res.status(201).json({
        handRaise,
        lesson,
        metrics: calculateTimeSavedMetrics(store.lessons),
      });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Real Gemini TTS Synthesis (gemini-3.8-flash-lite-tts via v1beta)
  app.post('/api/avatar/speak', async (req, res) => {
    const body = req.body ?? {};
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 900) : '';
    const voiceName: GeminiVoiceName = VALID_VOICES.includes(body.voiceName)
      ? body.voiceName
      : 'Charon';
    const style =
      typeof body.style === 'string' && body.style.trim()
        ? body.style.trim().slice(0, 120)
        : 'Clear, warm, articulate university lecturer';

    if (text.length < 3) {
      res.status(400).json({ error: 'Ovoz chiqarish uchun matn kiriting.' });
      return;
    }

    const ttsClient = ttsAiClient ?? createTtsGeminiClient();
    if (!ttsClient) {
      res.status(503).json({
        error:
          'API kaliti sozlanmagan. Jonli ovoz sintezi uchun Settings > Secrets bo‘limiga kalit kiriting.',
      });
      return;
    }

    try {
      const response = await ttsClient.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: { style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Audio oqimi shakllanmadi.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/src/assets', express.static(path.resolve(process.cwd(), 'src/assets')));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LearnStack server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
