'use strict';

/**
 * [EN]    CMS signature validation example — SolidSign API (Express.js).
 *         Start : node src/index.js  (or: npm start)
 *         Batch : POST http://localhost:8195/api/cms/validate/batch
 *         Form  : POST http://localhost:8195/api/cms/validate/form
 *
 * [PT-BR] Exemplo de validação de assinatura CMS — API SolidSign (Express.js).
 *         Iniciar : node src/index.js  (ou: npm start)
 *         Batch   : POST http://localhost:8195/api/cms/validate/batch
 *         Form    : POST http://localhost:8195/api/cms/validate/form
 *
 * [EN]    For DETACHED CAdES: set SOLIDSIGN_BATCH_ORIGINAL_PATH (batch) or send originalFile[] (form).
 * [PT-BR] Para CAdES DETACHED: configure SOLIDSIGN_BATCH_ORIGINAL_PATH (batch) ou envie originalFile[] (form).
 */

require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const ValidationService = require('./service');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const service = new ValidationService();

// ─── Batch endpoint ───────────────────────────────────────────────────────────
// [EN]    Reads .p7s/.p7b/.p7m files from SOLIDSIGN_BATCH_INPUT_PATH and saves the report to SOLIDSIGN_BATCH_OUTPUT_PATH
//         If SOLIDSIGN_BATCH_ORIGINAL_PATH is set, loads matching original files for DETACHED CAdES validation.
// [PT-BR] Lê arquivos .p7s/.p7b/.p7m de SOLIDSIGN_BATCH_INPUT_PATH e salva o relatório em SOLIDSIGN_BATCH_OUTPUT_PATH
//         Se SOLIDSIGN_BATCH_ORIGINAL_PATH estiver definido, carrega os arquivos originais correspondentes para validação CAdES DETACHED.

app.post('/api/cms/validate/batch', async (req, res) => {
  const inputPath  = process.env.SOLIDSIGN_BATCH_INPUT_PATH || '';
  const outputPath = process.env.SOLIDSIGN_BATCH_OUTPUT_PATH || '';

  if (!inputPath || !fs.existsSync(inputPath) || !fs.statSync(inputPath).isDirectory()) {
    return res.status(400).json({ error: `Invalid input path: ${inputPath}` });
  }

  const outPath = await service.validateBatch(inputPath, outputPath);
  if (outPath) return res.json({ message: `Validation complete! Report saved to: ${outPath}` });
  return res.status(500).json({ error: 'Validation failed. Check logs.' });
});

// ─── Form endpoint ────────────────────────────────────────────────────────────
// [EN]    Accepts multipart/form-data with:
//           document[]      — one or more CMS signature files (.p7s/.p7b/.p7m)
//           originalFile[]  — (optional) original files for DETACHED CAdES validation
//           authorization   — Bearer token
//           baseUrl         — SolidSign API base URL
// [PT-BR] Aceita multipart/form-data com:
//           document[]      — um ou mais arquivos de assinatura CMS (.p7s/.p7b/.p7m)
//           originalFile[]  — (opcional) arquivos originais para validação de CAdES DETACHED
//           authorization   — token Bearer
//           baseUrl         — URL base da API SolidSign

app.post('/api/cms/validate/form',
  upload.fields([{ name: 'document' }, { name: 'originalFile' }]),
  async (req, res) => {
    const documents     = (req.files && req.files['document'])      || [];
    const originalFiles = (req.files && req.files['originalFile'])  || [];
    const { authorization, baseUrl } = req.body;

    if (!documents.length) {
      return res.status(400).json({ error: 'No document files provided.' });
    }

    const report = await service.validateForm({ authorization, baseUrl, documents, originalFiles });
    if (report) return res.json(report);
    return res.status(500).json({ error: 'Validation failed. Check logs.' });
  }
);

const PORT = process.env.PORT || 8195;
app.listen(PORT, () => console.info(`SolidSign CMS Validation example running on port ${PORT}`));
