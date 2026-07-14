# 🇧🇷 SolidSign API - Exemplo de Validação de Assinatura CMS (CAdES)

Este projeto demonstra a integração com a **SolidSign API** para validar assinaturas digitais CAdES (CMS — `.p7s`, `.p7b`, `.p7m`), retornando um relatório de validação detalhado. Suporta dois modos: **batch** (pasta local) e **form** (upload HTTP), além de assinaturas **DETACHED** (com o arquivo original separado).

## Estrutura do Projeto

* **src/index.js:** Servidor Express que expõe `/batch` e `/form`. No `/form`, aceita o campo opcional `originalFile` (via `multer`) para validação DETACHED.
* **src/service.js:** Orquestra `POST /solidsign/dsig/validation/verify-cms`, montando `document[i]` e, quando aplicável, `originalFile[i]` alinhado por índice (casado por nome-base no modo batch).

## Configuração (.env)

| Atributo | Descrição | Exemplo / Valor |
| :--- | :--- | :--- |
| `SOLIDSIGN_API_BASE_URL` | URL base da SolidSign API (sem o caminho). | `https://solidsign.com.br` |
| `SOLIDSIGN_API_AUTHORIZATION` | Token JWT de autorização (Bearer). | `Bearer eyJhbGciOiJIUzI1...` |
| `SOLIDSIGN_BATCH_INPUT_PATH` | Pasta local com os arquivos CMS a validar (modo batch). | `C:/signed_cms` |
| `SOLIDSIGN_BATCH_ORIGINAL_PATH` *(opcional)* | Pasta com os arquivos originais para validação **DETACHED** (mesmo nome-base). | `C:/original_files` |
| `SOLIDSIGN_BATCH_OUTPUT_PATH` | Pasta onde o relatório JSON de validação será salvo. | `C:/validation_results` |

## Endpoints

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/api/cms/validate/batch` | Valida os CMS da pasta de entrada; anexa originais de `ORIGINAL_PATH` se configurado. |
| `POST` | `/api/cms/validate/form` | Valida CMS via `multipart` (campo `document`; `originalFile` opcional para DETACHED). |

## Stack
1. Node.js 18+
2. Express
3. axios + form-data (cliente HTTP)
4. multer (upload) + dotenv

## Como Executar

1. **Configurar:** `cp .env.example .env` e ajuste as variáveis.
2. **Instalar:** `npm install`
3. **Iniciar:** `npm start`
4. **Testar (batch):** `curl -X POST http://localhost:8195/api/cms/validate/batch`
5. **Testar (form, DETACHED):** `curl -X POST http://localhost:8195/api/cms/validate/form -F "document=@/caminho/assinatura.p7s" -F "originalFile=@/caminho/original.pdf" -F "authorization=Bearer eyJ..." -F "baseUrl=https://solidsign.com.br"`

## Resposta

O relatório contém `documentCount` e `documentValidations[]` com `globalIndication`, quantidade de assinaturas e detalhes de cada uma (tipo, padrão, perfil, integridade, validade do certificado, carimbos de tempo).

## Tratamento de Erros
O serviço captura erros **HTTP** da SolidSign (via `axios`) e registra o status e o corpo detalhado no console. Para CAdES DETACHED, cada `originalFile` deve corresponder ao `document` de mesmo índice.

---

# 🇬🇧 SolidSign API - CMS Signature Validation Example (CAdES)

This project demonstrates the integration with the **SolidSign API** to validate CAdES digital signatures (CMS — `.p7s`, `.p7b`, `.p7m`), returning a detailed validation report. It supports two modes: **batch** (local folder) and **form** (HTTP upload), plus **DETACHED** signatures (with the original file separate).

## Project Structure

* **src/index.js:** Express server exposing `/batch` and `/form`. The `/form` endpoint accepts the optional `originalFile` field (via `multer`) for DETACHED validation.
* **src/service.js:** Orchestrates `POST /solidsign/dsig/validation/verify-cms`, building `document[i]` and, when applicable, `originalFile[i]` aligned by index (matched by base name in batch mode).

## Configuration (.env)

| Attribute | Description | Example / Value |
| :--- | :--- | :--- |
| `SOLIDSIGN_API_BASE_URL` | Base URL of the SolidSign API (without path). | `https://solidsign.com.br` |
| `SOLIDSIGN_API_AUTHORIZATION` | Authorization JWT Token (Bearer). | `Bearer eyJhbGciOiJIUzI1...` |
| `SOLIDSIGN_BATCH_INPUT_PATH` | Local folder with CMS files to validate (batch mode). | `C:/signed_cms` |
| `SOLIDSIGN_BATCH_ORIGINAL_PATH` *(optional)* | Folder with the original files for **DETACHED** validation (same base name). | `C:/original_files` |
| `SOLIDSIGN_BATCH_OUTPUT_PATH` | Local folder where the JSON validation report will be saved. | `C:/validation_results` |

## Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `POST` | `/api/cms/validate/batch` | Validates CMS files in the input folder; attaches originals from `ORIGINAL_PATH` if configured. |
| `POST` | `/api/cms/validate/form` | Validates CMS via `multipart` (field `document`; optional `originalFile` for DETACHED). |

## Stack
1. Node.js 18+
2. Express
3. axios + form-data (HTTP client)
4. multer (upload) + dotenv

## How to Run

1. **Configure:** `cp .env.example .env` and set the variables.
2. **Install:** `npm install`
3. **Start:** `npm start`
4. **Test (batch):** `curl -X POST http://localhost:8195/api/cms/validate/batch`
5. **Test (form, DETACHED):** `curl -X POST http://localhost:8195/api/cms/validate/form -F "document=@/path/signature.p7s" -F "originalFile=@/path/original.pdf" -F "authorization=Bearer eyJ..." -F "baseUrl=https://solidsign.com.br"`

## Response

The report contains `documentCount` and `documentValidations[]` with `globalIndication`, the signature count, and the details of each one (type, standard, profile, integrity, certificate validity, timestamps).

## Error Handling
The service catches SolidSign **HTTP** errors (via `axios`) and logs the status and detailed body to the console. For DETACHED CAdES, each `originalFile` must match the `document` at the same index.

---

# 🇪🇸 SolidSign API - Ejemplo de Validación de Firma CMS (CAdES)

Este proyecto demuestra la integración con la **SolidSign API** para validar firmas digitales CAdES (CMS — `.p7s`, `.p7b`, `.p7m`), devolviendo un informe de validación detallado. Admite dos modos: **batch** (carpeta local) y **form** (carga HTTP), además de firmas **DETACHED** (con el archivo original por separado).

## Estructura del Proyecto

* **src/index.js:** Servidor Express que expone `/batch` y `/form`. El endpoint `/form` acepta el campo opcional `originalFile` (vía `multer`) para validación DETACHED.
* **src/service.js:** Orquesta `POST /solidsign/dsig/validation/verify-cms`, armando `document[i]` y, cuando aplica, `originalFile[i]` alineado por índice (casado por nombre base en modo batch).

## Configuración (.env)

| Atributo | Descripción | Ejemplo / Valor |
| :--- | :--- | :--- |
| `SOLIDSIGN_API_BASE_URL` | URL base de la SolidSign API (sin la ruta). | `https://solidsign.com.br` |
| `SOLIDSIGN_API_AUTHORIZATION` | Token JWT de autorización (Bearer). | `Bearer eyJhbGciOiJIUzI1...` |
| `SOLIDSIGN_BATCH_INPUT_PATH` | Carpeta local con los archivos CMS a validar (modo batch). | `C:/signed_cms` |
| `SOLIDSIGN_BATCH_ORIGINAL_PATH` *(opcional)* | Carpeta con los archivos originales para validación **DETACHED** (mismo nombre base). | `C:/original_files` |
| `SOLIDSIGN_BATCH_OUTPUT_PATH` | Carpeta donde se guardará el informe JSON de validación. | `C:/validation_results` |

## Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/cms/validate/batch` | Valida los CMS de la carpeta de entrada; adjunta originales de `ORIGINAL_PATH` si está configurado. |
| `POST` | `/api/cms/validate/form` | Valida CMS vía `multipart` (campo `document`; `originalFile` opcional para DETACHED). |

## Stack
1. Node.js 18+
2. Express
3. axios + form-data (cliente HTTP)
4. multer (carga) + dotenv

## Cómo Ejecutar

1. **Configurar:** `cp .env.example .env` y ajuste las variables.
2. **Instalar:** `npm install`
3. **Iniciar:** `npm start`
4. **Probar (batch):** `curl -X POST http://localhost:8195/api/cms/validate/batch`
5. **Probar (form, DETACHED):** `curl -X POST http://localhost:8195/api/cms/validate/form -F "document=@/ruta/firma.p7s" -F "originalFile=@/ruta/original.pdf" -F "authorization=Bearer eyJ..." -F "baseUrl=https://solidsign.com.br"`

## Respuesta

El informe contiene `documentCount` y `documentValidations[]` con `globalIndication`, la cantidad de firmas y los detalles de cada una (tipo, estándar, perfil, integridad, validez del certificado, sellos de tiempo).

## Gestión de Errores
El servicio captura errores **HTTP** de SolidSign (vía `axios`) y registra el estado y el cuerpo detallado en la consola. Para CAdES DETACHED, cada `originalFile` debe corresponder al `document` del mismo índice.
