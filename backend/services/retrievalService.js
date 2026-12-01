const { createSupabaseAdmin } = require('./supabaseAdmin');

const MAX_CONTEXT_CHUNKS = 8;
const MAX_CONTEXT_CHARS = 14000;

function sanitizeSearchQuery(text) {
    return (text || '')
        .replace(/[^\p{L}\p{N}\s_-]/gu, ' ')
        .split(/\s+/)
        .filter((word) => word.length > 2)
        .slice(0, 16)
        .join(' ');
}

function formatRetrievedContext(chunks) {
    if (!chunks || chunks.length === 0) {
        return '';
    }

    let totalChars = 0;
    const sections = [];

    for (const chunk of chunks) {
        const attachment = chunk.chat_attachments || {};
        const header = [
            `Source: ${attachment.file_name || 'Unknown file'}`,
            `Role: ${attachment.file_role || 'Other'}`,
            chunk.page_or_sheet ? `Location: ${chunk.page_or_sheet}` : null,
            `Chunk: ${chunk.chunk_index}`
        ].filter(Boolean).join(' | ');

        const block = `--- Room File Context ---\n${header}\n${chunk.content}\n--- End Context ---`;
        if (totalChars + block.length > MAX_CONTEXT_CHARS) break;

        sections.push(block);
        totalChars += block.length;
    }

    return sections.join('\n\n');
}

async function fallbackKeywordSearch(supabase, sessionId, query) {
    const keywords = sanitizeSearchQuery(query).split(/\s+/).filter(Boolean).slice(0, 4);

    if (keywords.length === 0) {
        const { data, error } = await supabase
            .from('chat_file_chunks')
            .select(`
                id,
                attachment_id,
                session_id,
                chunk_index,
                page_or_sheet,
                content,
                token_estimate,
                chat_attachments!inner(file_name, file_role, processing_status)
            `)
            .eq('session_id', sessionId)
            .eq('chat_attachments.processing_status', 'ready')
            .limit(MAX_CONTEXT_CHUNKS);

        if (error) return [];
        return data || [];
    }

    let request = supabase
        .from('chat_file_chunks')
        .select(`
            id,
            attachment_id,
            session_id,
            chunk_index,
            page_or_sheet,
            content,
            token_estimate,
            chat_attachments!inner(file_name, file_role, processing_status)
        `)
        .eq('session_id', sessionId)
        .eq('chat_attachments.processing_status', 'ready')
        .limit(MAX_CONTEXT_CHUNKS);

    request = request.or(keywords.map((word) => `content.ilike.%${word}%`).join(','));

    const { data, error } = await request;
    if (error) {
        console.error('Fallback retrieval failed:', error);
        return [];
    }

    return data || [];
}

async function retrieveRoomContext({ sessionId, query }) {
    if (!sessionId || !query) {
        return { contextText: '', chunks: [] };
    }

    const supabase = createSupabaseAdmin();
    const searchQuery = sanitizeSearchQuery(query);
    let chunks = [];

    try {
        if (searchQuery) {
            const { data, error } = await supabase
                .from('chat_file_chunks')
                .select(`
                    id,
                    attachment_id,
                    session_id,
                    chunk_index,
                    page_or_sheet,
                    content,
                    token_estimate,
                    chat_attachments!inner(file_name, file_role, processing_status)
                `)
                .eq('session_id', sessionId)
                .eq('chat_attachments.processing_status', 'ready')
                .textSearch('search_vector', searchQuery, {
                    type: 'websearch',
                    config: 'simple'
                })
                .limit(MAX_CONTEXT_CHUNKS);

            if (error) throw error;
            chunks = data || [];
        }
    } catch (error) {
        console.warn('Full-text retrieval failed, using keyword fallback:', error.message);
        chunks = await fallbackKeywordSearch(supabase, sessionId, query);
    }

    if (chunks.length === 0) {
        chunks = await fallbackKeywordSearch(supabase, sessionId, query);
    }

    return {
        contextText: formatRetrievedContext(chunks),
        chunks
    };
}

async function saveRoomFileUsages({ sessionId, userMessage, model, chunks }) {
    if (!sessionId || !chunks || chunks.length === 0) return;

    const supabase = createSupabaseAdmin();
    const rows = chunks.map((chunk, index) => ({
        session_id: sessionId,
        chunk_id: chunk.id,
        attachment_id: chunk.attachment_id,
        user_message_preview: (userMessage || '').slice(0, 500),
        model,
        rank: index + 1
    }));

    const { error } = await supabase
        .from('chat_file_usages')
        .insert(rows);

    if (error) {
        console.warn('Failed to save room file usages:', error.message);
    }
}

module.exports = {
    retrieveRoomContext,
    saveRoomFileUsages,
    formatRetrievedContext
};
