import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // AI Insight API Route
  app.post('/api/ai-insight', async (req, res) => {
    try {
      const { prompt, context } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          success: false,
          error: 'GEMINI_API_KEY 未配置，请在设置中配置密钥以获取 AI 深度分析。',
        });
      }

      const systemInstruction = `你是一位精通概率论与数理统计的教授与直觉实验室 AI 导师。
你的任务是以清晰、生动、数学严谨且易于理解的方式解释大数定律（切比雪夫大数定律、辛钦大数定律、伯努利大数定律）、收敛速度、赌徒谬误、柯西分布无均值失效边界以及切比雪夫不等式与中心极限定理样本量估计。
请使用 Markdown 格式输出，公式使用 LaTeX 规范（例如 $\\bar{X}_n \\xrightarrow{P} \\mu$）。回答要条理清晰，结合用户当前实验的数据和背景。`;

      const userMessage = `实验上下文环境：${JSON.stringify(context || {})}
用户问题/分析请求：${prompt || '请对当前大数定律实验结果进行深度概率统计学诊断与直觉解释。'}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: userMessage,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({
        success: true,
        text: response.text,
      });
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      res.status(500).json({
        success: false,
        error: err.message || 'AI 分析生成失败',
      });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
