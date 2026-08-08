import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { EvidenceAuditorAgent } from './server/agents/EvidenceAuditorAgent.js';

const DEMO_POLICY = `Employees must use MFA.
Inactive customer data must not be retained longer than necessary.
Password rotation requirements must be followed only where explicitly defined.`;

const DEMO_TRANSCRIPT = `Manager: "We'll keep inactive customer accounts for five years just in case."
Developer: "Okay, I'll add that to the system."
Manager: "Everyone should already be using MFA."`;

const DEMO_UNSUPPORTED_QUESTION = 'Does the policy require password rotation every 180 days?';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  const agent = new EvidenceAuditorAgent();

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'EvidenceGuard Agent Service',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      mode: process.env.GEMINI_API_KEY ? 'gemini_ai' : 'deterministic_fallback',
    });
  });

  // Get Demo Data endpoint
  app.get('/api/demo', (req, res) => {
    res.json({
      policyText: DEMO_POLICY,
      transcriptText: DEMO_TRANSCRIPT,
      sampleQuestion: DEMO_UNSUPPORTED_QUESTION,
      supportedQuestion: 'Is MFA required for all employees?',
    });
  });

  // Execute Compliance Audit endpoint
  app.post('/api/audit', async (req, res) => {
    try {
      const { policyText, transcriptText, question, forceDemo } = req.body || {};
      const auditResult = await agent.audit({
        policyText,
        transcriptText,
        question,
        forceDemo: Boolean(forceDemo),
      });

      res.json(auditResult);
    } catch (err: any) {
      console.error('Audit API error:', err);
      res.status(500).json({
        error: 'Audit execution failed',
        message: err.message || 'An unknown error occurred during audit',
      });
    }
  });

  // Vite development middleware or production static serving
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
    console.log(`🛡️ EvidenceGuard server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
