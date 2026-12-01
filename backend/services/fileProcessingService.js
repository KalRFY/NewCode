const path = require('path');
const { createSupabaseAdmin } = require('./supabaseAdmin');
const { TEXT_EXTENSIONS, IMAGE_MIME_TYPES } = require('./aiService');

const DEFAULT_CHUNK_SIZE = 3500;
const DEFAULT_OVERLAP = 350;

const ROLE_VALUES = new Set(['Requirement', 'Test Case', 'Evidence', 'Defect', 'Report', 'Other']);

function safeRequire(packageName) {
    try {
        return require(packageName);
    } catch (error) {
        return null;
    }
}

function normalizeFileRole(role) {
    return ROLE_VALUES.has(role) ? role : 'Other';
}

function estimateTokens(text) {
    return Math.ceil((text || '').length / 4);
}

function buildChunks(text, sourceLabel) {
    const normalized = (text || '').replace(/\r\n/g, '\n').trim();
    if (!normalized) return [];

    const chunks = [];
    let start = 0;
    let index = 0;

    while (start < normalized.length) {
        let end = Math.min(start + DEFAULT_CHUNK_SIZE, normalized.length);
        const nextBreak = normalized.lastIndexOf('\n', end);

        if (nextBreak > start + 800) {
            end = nextBreak;
        }

        const content = normalized.slice(start, end).trim();
        if (content) {
            chunks.push({
                chunk_index: index,
                page_or_sheet: sourceLabel || null,
                content,
                token_estimate: estimateTokens(content)
            });
            index += 1;
        }

        if (end >= normalized.length) break;
        start = Math.max(end - DEFAULT_OVERLAP, start + 1);
    }

    return chunks;
}

async function extractTextFromFile(file) {
    const ext = path.extname(file.originalname).toLowerCase();

    if (TEXT_EXTENSIONS.has(ext)) {
        return {
            text: file.buffer.toString('utf-8'),
            summary: `Text content extracted from ${file.originalname}.`,
            sourceLabel: ext === '.csv' ? 'CSV' : null
        };
    }

    if (ext === '.pdf') {
        const pdfParse = safeRequire('pdf-parse');
        if (!pdfParse) {
            return {
                text: '',
                summary: 'PDF uploaded. Text extraction requires the optional pdf-parse dependency.',
                sourceLabel: 'PDF'
            };
        }

        const parsed = await pdfParse(file.buffer);
        return {
            text: parsed.text || '',
            summary: `PDF text extracted from ${parsed.numpages || 'unknown'} pages.`,
            sourceLabel: 'PDF'
        };
    }

    if (ext === '.docx') {
        const mammoth = safeRequire('mammoth');
        if (!mammoth) {
            return {
                text: '',
                summary: 'DOCX uploaded. Text extraction requires the optional mammoth dependency.',
                sourceLabel: 'DOCX'
            };
        }

        const parsed = await mammoth.extractRawText({ buffer: file.buffer });
        return {
            text: parsed.value || '',
            summary: 'DOCX text extracted.',
            sourceLabel: 'DOCX'
        };
    }

    if (ext === '.xlsx' || ext === '.xls') {
        const xlsx = safeRequire('xlsx');
        if (!xlsx) {
            return {
                text: '',
                summary: 'Spreadsheet uploaded. Text extraction requires the optional xlsx dependency.',
                sourceLabel: 'Workbook'
            };
        }

        const workbook = xlsx.read(file.buffer, { type: 'buffer' });
        const sheetTexts = workbook.SheetNames.map((sheetName) => {
            const csv = xlsx.utils.sheet_to_csv(workbook.Sheets[sheetName]);
            return `--- Sheet: ${sheetName} ---\n${csv}`;
        });

        return {
            text: sheetTexts.join('\n\n'),
            summary: `Spreadsheet text extracted from ${workbook.SheetNames.length} sheet(s).`,
            sourceLabel: 'Workbook'
        };
    }

    if (IMAGE_MIME_TYPES.has(file.mimetype)) {
        return {
            text: `[Image file: ${file.originalname}]\nMIME type: ${file.mimetype}\nUse this file as visual evidence/context when attached directly to a chat message.`,
            summary: 'Image uploaded as visual evidence. OCR/caption can be added by a provider vision job.',
            sourceLabel: 'Image'
        };
    }

    return {
        text: '',
        summary: `File uploaded with type ${file.mimetype}. No extractor is available yet.`,
        sourceLabel: null
    };
}

async function markAttachment(supabase, attachmentId, updates) {
    const { error } = await supabase
        .from('chat_attachments')
        .update(updates)
        .eq('id', attachmentId);

    if (error) {
        console.error('Failed to update attachment status:', error);
    }
}

async function createProcessingJob(supabase, attachmentId, sessionId) {
    const { data, error } = await supabase
        .from('file_processing_jobs')
        .insert({
            attachment_id: attachmentId,
            session_id: sessionId,
            status: 'uploaded'
        })
        .select()
        .single();

    if (error) {
        console.warn('Failed to create processing job. Did you run the room knowledge migration?', error.message);
        return null;
    }

    return data;
}

async function updateProcessingJob(supabase, jobId, updates) {
    if (!jobId) return;

    const { error } = await supabase
        .from('file_processing_jobs')
        .update(updates)
        .eq('id', jobId);

    if (error) {
        console.error('Failed to update processing job:', error);
    }
}

async function processUploadedFile({ attachmentId, sessionId, file }) {
    const supabase = createSupabaseAdmin();
    const job = await createProcessingJob(supabase, attachmentId, sessionId);

    try {
        await markAttachment(supabase, attachmentId, {
            processing_status: 'extracting',
            processing_error: null
        });
        await updateProcessingJob(supabase, job?.id, {
            status: 'extracting',
            started_at: new Date().toISOString()
        });

        const extraction = await extractTextFromFile(file);

        await markAttachment(supabase, attachmentId, {
            processing_status: 'chunking',
            summary: extraction.summary
        });
        await updateProcessingJob(supabase, job?.id, { status: 'chunking' });

        const chunks = buildChunks(extraction.text, extraction.sourceLabel);

        if (chunks.length > 0) {
            const { error: chunkError } = await supabase
                .from('chat_file_chunks')
                .insert(chunks.map((chunk) => ({
                    attachment_id: attachmentId,
                    session_id: sessionId,
                    ...chunk
                })));

            if (chunkError) throw chunkError;
        }

        await markAttachment(supabase, attachmentId, {
            processing_status: 'ready',
            processing_error: null,
            extracted_at: new Date().toISOString()
        });
        await updateProcessingJob(supabase, job?.id, {
            status: 'ready',
            finished_at: new Date().toISOString()
        });

        return {
            status: 'ready',
            summary: extraction.summary,
            chunkCount: chunks.length
        };
    } catch (error) {
        console.error(`Failed to process file ${file.originalname}:`, error);
        await markAttachment(supabase, attachmentId, {
            processing_status: 'failed',
            processing_error: error.message
        });
        await updateProcessingJob(supabase, job?.id, {
            status: 'failed',
            error_message: error.message,
            finished_at: new Date().toISOString()
        });

        return {
            status: 'failed',
            error: error.message,
            chunkCount: 0
        };
    }
}

module.exports = {
    normalizeFileRole,
    processUploadedFile,
    buildChunks,
    extractTextFromFile
};
