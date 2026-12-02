import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      status: 403,
      message:
        'Kunci API Gemini belum valid atau tidak memiliki izin. Periksa GEMINI_API_KEY di panel Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message:
        'Batas kuota layanan suara sementara tercapai. Anda dapat mencoba lagi sebentar atau memakai mode Suara Lokal.',
    };
  }
  return {
    status: 502,
    message: 'Layanan Google TTS sedang mengalami gangguan sementara.',
  };
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Endpoint Text-to-Speech (Google Gemini TTS -> WAV audio)
  app.post('/api/tts', async (req: Request, res: Response) => {
    const rawText = sanitizeString(req.body?.text, 1800);
    if (!rawText) {
      res.status(400).json({ error: 'Teks yang akan dibacakan tidak boleh kosong.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum dikonfigurasi pada server. Periksa panel Settings > Secrets atau gunakan mode Suara Lokal.',
      });
      return;
    }

    const voiceName = req.body?.voice === 'Kore' ? 'Kore' : 'Charon';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: rawText,
                speechMetadata: {
                  style:
                    'Calm, articulate, warm, intelligent AI assistant speaking clear natural Indonesian',
                },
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

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        res.status(502).json({
          error: 'Audio tidak berhasil dihasilkan oleh layanan Google TTS.',
        });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Endpoint Asisten AI Konseling SD untuk menjawab pertanyaan singkat lalu dibacakan
  app.post('/api/assistant/ask', async (req: Request, res: Response) => {
    const question = sanitizeString(req.body?.question, 600);
    if (!question) {
      res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum dikonfigurasi pada server. Periksa panel Settings > Secrets.',
      });
      return;
    }

    const ctx =
      req.body?.studentContext && typeof req.body.studentContext === 'object'
        ? {
            nama: sanitizeString(req.body.studentContext.nama, 120),
            kelas: sanitizeString(req.body.studentContext.kelas, 40),
            kodeProfil: sanitizeString(req.body.studentContext.kodeProfil, 120),
            ringkasan: sanitizeString(req.body.studentContext.ringkasan, 700),
            tipeHd: sanitizeString(req.body.studentContext.tipeHd, 120),
            strategi: sanitizeString(req.body.studentContext.strategi, 400),
            simpulAktif: sanitizeString(req.body.studentContext.simpulAktif, 240),
          }
        : null;

    const contextBlock = ctx && ctx.nama
      ? [
          `Data Siswa Aktif:`,
          `- Nama: ${ctx.nama} (${ctx.kelas})`,
          `- Kode Profil: ${ctx.kodeProfil}`,
          `- Tipe Human Design: ${ctx.tipeHd}`,
          `- Strategi Utama: ${ctx.strategi}`,
          ctx.simpulAktif ? `- Simpul Matrix Disorot: ${ctx.simpulAktif}` : '',
          `- Ringkasan: ${ctx.ringkasan}`,
        ]
          .filter(Boolean)
          .join('\n')
      : 'Belum ada profil siswa yang dipilih di dasbor saat ini.';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${contextBlock}\n\nPertanyaan Guru BK / Wali Kelas:\n${question}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'Anda adalah asisten suara cerdas bergaya J.A.R.V.I.S. untuk layanan Bimbingan Konseling Sekolah Dasar (BK Pintar SD). ' +
            'Jawablah dalam bahasa Indonesia yang hangat, jelas, praktis untuk guru SD, dan ringkas dalam 2 hingga 4 kalimat agar nyaman langsung dibacakan menjadi suara. ' +
            'Hindari format markdown, tanda bintang, atau daftar bullet panjang. Ingat bahwa Human Design dan Destiny Matrix adalah kompas refleksi pedagogis, bukan diagnosis medis.',
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Asisten tidak mengembalikan jawaban.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
