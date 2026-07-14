'use strict';

/**
 * [EN]    CMS signature validation service — POST /solidsign/dsig/validation/verify-cms
 * [PT-BR] Serviço de validação de assinatura CMS — POST /solidsign/dsig/validation/verify-cms
 *
 * [EN]    For DETACHED CAdES signatures, provide the original file alongside the .p7s/.p7b/.p7m file.
 *         Set SOLIDSIGN_BATCH_ORIGINAL_PATH (batch) or send the originalFile field (form).
 * [PT-BR] Para assinaturas CAdES DETACHED, forneça o arquivo original junto ao .p7s/.p7b/.p7m.
 *         Configure SOLIDSIGN_BATCH_ORIGINAL_PATH (batch) ou envie o campo originalFile (form).
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// [EN]    Supported CMS signature file extensions
// [PT-BR] Extensões de arquivo de assinatura CMS suportadas
const CMS_EXTENSIONS = ['.p7s', '.p7b', '.p7m'];

class ValidationService {
  constructor() {
    this.baseUrl = (process.env.SOLIDSIGN_API_BASE_URL || '').replace(/\/$/, '');
    this.authorization = process.env.SOLIDSIGN_API_AUTHORIZATION || '';
  }

  // ─── Batch: reads files from local folder ────────────────────────────────

  async validateBatch(inputPath, outputPath) {
    const originalPath = (process.env.SOLIDSIGN_BATCH_ORIGINAL_PATH || '').trim();

    const files = fs.readdirSync(inputPath)
      .filter(f => CMS_EXTENSIONS.includes(path.extname(f).toLowerCase()))
      .map(f => path.join(inputPath, f));

    if (!files.length) {
      console.log(`No .p7s/.p7b/.p7m files found in ${inputPath}`);
      return null;
    }

    const form = new FormData();
    files.forEach((f, i) => {
      form.append(`document[${i}]`, fs.createReadStream(f), { filename: path.basename(f) });

      // [EN]    If original path is set, look for a matching original file (same name without CMS ext)
      // [PT-BR] Se o caminho original estiver definido, busca o arquivo original correspondente (mesmo nome sem extensão CMS)
      if (originalPath && fs.existsSync(originalPath) && fs.statSync(originalPath).isDirectory()) {
        const baseName = path.basename(f, path.extname(f));
        const originalFiles = fs.readdirSync(originalPath).filter(o => path.basename(o, path.extname(o)) === baseName);
        if (originalFiles.length > 0) {
          const originalFilePath = path.join(originalPath, originalFiles[0]);
          form.append(`originalFile[${i}]`, fs.createReadStream(originalFilePath), { filename: originalFiles[0] });
        }
      }
    });

    try {
      const resp = await axios.post(
        `${this.baseUrl}/solidsign/dsig/validation/verify-cms`,
        form,
        { headers: { Authorization: this.authorization, ...form.getHeaders() }, timeout: 120000 }
      );

      fs.mkdirSync(outputPath, { recursive: true });
      const outPath = path.join(outputPath, `validation_report_${Date.now()}.json`);
      fs.writeFileSync(outPath, JSON.stringify(resp.data, null, 2), 'utf8');
      console.log(`Validation complete. Report saved to: ${outPath}`);
      return outPath;
    } catch (err) {
      this._logError('validateBatch', err);
      return null;
    }
  }

  // ─── Form: receives files from HTTP request ───────────────────────────────

  async validateForm({ authorization, baseUrl, documents, originalFiles }) {
    const form = new FormData();
    documents.forEach((d, i) => form.append(`document[${i}]`, d.buffer, { filename: d.originalname }));

    // [EN]    Attach original files if provided (for DETACHED CAdES validation)
    // [PT-BR] Anexa arquivos originais se fornecidos (para validação de CAdES DETACHED)
    if (originalFiles && originalFiles.length > 0) {
      originalFiles.forEach((o, i) => form.append(`originalFile[${i}]`, o.buffer, { filename: o.originalname }));
    }

    try {
      const resp = await axios.post(
        `${(baseUrl || '').replace(/\/$/, '')}/solidsign/dsig/validation/verify-cms`,
        form,
        { headers: { Authorization: authorization, ...form.getHeaders() }, timeout: 120000 }
      );
      return resp.data;
    } catch (err) {
      this._logError('validateForm', err);
      return null;
    }
  }

  _logError(context, err) {
    if (err.response) {
      console.error(`SolidSign API error ${err.response.status} during ${context}: ${JSON.stringify(err.response.data)}`);
    } else {
      console.error(`Unexpected error during ${context}: ${err.message}`);
    }
  }
}

module.exports = ValidationService;
