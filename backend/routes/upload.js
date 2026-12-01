const express = require('express');
const router = express.Router();
const multer = require('multer');
const { TEXT_EXTENSIONS, IMAGE_MIME_TYPES } = require('../services/aiService');
const { createSupabaseAdmin } = require('../services/supabaseAdmin');
const { normalizeFileRole, processUploadedFile } = require('../services/fileProcessingService');
const path = require('path');

// Configure Multer (memory storage)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024,
        files: 50
    }
});

// Upload endpoint
router.post('/', upload.array('files', 50), async (req, res, next) => {
    try {
        const sessionId = req.body.sessionId;
        const fileRole = normalizeFileRole(req.body.fileRole);
        const files = req.files;

        if (!sessionId) {
            return res.status(400).json({ error: 'sessionId is required' });
        }

        if (!files || files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }

        const supabase = createSupabaseAdmin();

        const uploadedFiles = [];
        const fileContents = [];

        // Process each file
        for (const file of files) {
            const ext = path.extname(file.originalname).toLowerCase();
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
            const storagePath = `${sessionId}/${fileName}`;

            // Upload to Supabase Storage
            const { data, error } = await supabase.storage
                .from('chat-files')
                .upload(storagePath, file.buffer, {
                    contentType: file.mimetype,
                    upsert: false
                });

            if (error) {
                console.error('Supabase upload error:', error);
                throw new Error(`Failed to upload file ${file.originalname}: ${error.message}`);
            }

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('chat-files')
                .getPublicUrl(storagePath);

            let content = null;
            let base64Buffer = null;
            
            if (TEXT_EXTENSIONS.has(ext)) {
                content = file.buffer.toString('utf-8');
            } else if (IMAGE_MIME_TYPES.has(file.mimetype)) {
                base64Buffer = file.buffer.toString('base64');
            }

            // Insert attachment metadata into the DB
            const insertPayload = {
                session_id: sessionId,
                file_name: file.originalname,
                file_type: file.mimetype,
                file_size: file.size,
                storage_path: storagePath,
                file_role: fileRole,
                processing_status: 'uploaded'
            };

            let { data: attachment, error: dbError } = await supabase
                .from('chat_attachments')
                .insert(insertPayload)
                .select()
                .single();

            if (dbError && dbError.message && dbError.message.includes('file_role')) {
                console.warn('Room knowledge columns are not available yet. Run backend/room_knowledge_schema.sql.');
                const fallback = await supabase
                    .from('chat_attachments')
                    .insert({
                    session_id: sessionId,
                    file_name: file.originalname,
                    file_type: file.mimetype,
                    file_size: file.size,
                    storage_path: storagePath
                    })
                    .select()
                    .single();

                attachment = fallback.data;
                dbError = fallback.error;
            }

            if (dbError) {
                console.error('Failed to insert chat attachment metadata:', dbError);
                throw new Error(`Failed to save attachment metadata for ${file.originalname}: ${dbError.message}`);
            }

            let processing = {
                status: attachment.processing_status || 'uploaded',
                chunkCount: 0
            };

            if (attachment.file_role !== undefined) {
                processing = await processUploadedFile({
                    attachmentId: attachment.id,
                    sessionId,
                    file
                });
            }

            uploadedFiles.push({
                id: attachment.id,
                name: file.originalname,
                type: file.mimetype,
                size: file.size,
                file_role: attachment.file_role || fileRole,
                processing_status: processing.status,
                processing_error: processing.error || null,
                chunk_count: processing.chunkCount || 0,
                storage_path: storagePath,
                url: publicUrl
            });

            fileContents.push({
                name: file.originalname,
                mimeType: file.mimetype,
                content: content,
                buffer: base64Buffer
            });
        }

        res.json({
            message: 'Files uploaded successfully',
            files: uploadedFiles,
            fileContents: fileContents
        });

    } catch (error) {
        next(error);
    }
});

router.get('/files/:sessionId', async (req, res, next) => {
    try {
        const supabase = createSupabaseAdmin();
        const { sessionId } = req.params;

        let { data, error } = await supabase
            .from('chat_attachments')
            .select('id, session_id, file_name, file_type, file_size, storage_path, file_role, processing_status, processing_error, summary, extracted_at, created_at')
            .eq('session_id', sessionId)
            .order('created_at', { ascending: false });

        if (error && error.message && (error.message.includes('file_role') || error.message.includes('processing_status'))) {
            const fallback = await supabase
                .from('chat_attachments')
                .select('id, session_id, file_name, file_type, file_size, storage_path, created_at')
                .eq('session_id', sessionId)
                .order('created_at', { ascending: false });

            data = fallback.data;
            error = fallback.error;
        }

        if (error) throw error;

        const files = (data || []).map((file) => {
            const { data: publicData } = supabase.storage
                .from('chat-files')
                .getPublicUrl(file.storage_path);

            return {
                ...file,
                file_role: file.file_role || 'Other',
                processing_status: file.processing_status || 'ready',
                url: publicData.publicUrl
            };
        });

        res.json({ files });
    } catch (error) {
        next(error);
    }
});

router.patch('/files/:attachmentId/role', async (req, res, next) => {
    try {
        const supabase = createSupabaseAdmin();
        const fileRole = normalizeFileRole(req.body.fileRole);

        const { data, error } = await supabase
            .from('chat_attachments')
            .update({ file_role: fileRole })
            .eq('id', req.params.attachmentId)
            .select()
            .single();

        if (error) throw error;
        res.json({ file: data });
    } catch (error) {
        next(error);
    }
});

router.get('/relations/:sessionId', async (req, res, next) => {
    try {
        const supabase = createSupabaseAdmin();

        const { data, error } = await supabase
            .from('chat_file_relations')
            .select('id, session_id, source_attachment_id, target_attachment_id, relation_type, confidence, created_by, created_at')
            .eq('session_id', req.params.sessionId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json({ relations: data || [] });
    } catch (error) {
        next(error);
    }
});

router.post('/relations', async (req, res, next) => {
    try {
        const supabase = createSupabaseAdmin();
        const { sessionId, sourceAttachmentId, targetAttachmentId, relationType } = req.body;

        if (!sessionId || !sourceAttachmentId || !targetAttachmentId) {
            return res.status(400).json({ error: 'sessionId, sourceAttachmentId, and targetAttachmentId are required' });
        }

        const { data, error } = await supabase
            .from('chat_file_relations')
            .insert({
                session_id: sessionId,
                source_attachment_id: sourceAttachmentId,
                target_attachment_id: targetAttachmentId,
                relation_type: relationType || 'related',
                created_by: 'manual'
            })
            .select()
            .single();

        if (error) throw error;
        res.json({ relation: data });
    } catch (error) {
        next(error);
    }
});

router.get('/usages/:sessionId', async (req, res, next) => {
    try {
        const supabase = createSupabaseAdmin();

        const { data, error } = await supabase
            .from('chat_file_usages')
            .select('id, attachment_id, chunk_id, user_message_preview, model, rank, created_at')
            .eq('session_id', req.params.sessionId)
            .order('created_at', { ascending: false })
            .limit(20);

        if (error) throw error;
        res.json({ usages: data || [] });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
