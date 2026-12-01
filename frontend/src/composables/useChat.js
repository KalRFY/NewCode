import { ref } from 'vue';
import { supabase } from '../supabase';
import { currentUser } from './useAuth';

// Module-level singleton refs — state persists across component re-renders
// and is NOT reset when useChat() is called multiple times.
const chats = ref([]);
const activeChatId = ref(null);
const isFetchingChats = ref(false);
const isFetchingMessages = ref(false);
const _hasInitiallyFetched = ref(false);

export function useChat() {
  const user = currentUser;

  // Fetch all chat sessions for the current user.
  // Uses merge strategy to preserve already-loaded messages and the active chat selection.
  const fetchChats = async (force = false) => {
    if (!user.value) return;

    // Skip re-fetching if we already have chats loaded and this is not a forced refresh.
    // This prevents Supabase TOKEN_REFRESHED events (tab visibility change) from wiping state.
    if (!force && _hasInitiallyFetched.value && chats.value.length > 0) {
      return;
    }

    isFetchingChats.value = true;
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.value.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Build a map of existing chats so we can preserve loaded messages
      const existingMap = new Map();
      for (const chat of chats.value) {
        existingMap.set(chat.id, chat);
      }

      // Preserve the current activeChatId before overwriting chats array
      const previousActiveId = activeChatId.value;

      // Merge: use new DB data for metadata, but keep existing messages if already loaded
      chats.value = data.map(session => {
        const existing = existingMap.get(session.id);
        return {
          id: session.id,
          title: session.title,
          provider: session.provider,
          mode: session.mode || 'general',
          messages: (existing && existing.messages.length > 0) ? existing.messages : []
        };
      });

      // Restore the previous active chat if it still exists in the list
      if (previousActiveId && chats.value.some(c => c.id === previousActiveId)) {
        activeChatId.value = previousActiveId;
      }

      _hasInitiallyFetched.value = true;
    } catch (err) {
      console.error('Error fetching chats:', err);
    } finally {
      isFetchingChats.value = false;
    }
  };

  // Fetch messages for a specific chat session
  const fetchMessages = async (sessionId) => {
    if (!sessionId) return [];
    
    isFetchingMessages.value = true;
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error fetching messages:', err);
      return [];
    } finally {
      isFetchingMessages.value = false;
    }
  };

  // Create a new chat session
  const createChatSession = async (title = 'New Chat', provider = 'openai', mode = 'general') => {
    if (!user.value) return null;

    try {
      let { data, error } = await supabase
        .from('chat_sessions')
        .insert([{ 
          user_id: user.value.id,
          title,
          provider,
          mode
        }])
        .select()
        .single();

      if (error && error.message && error.message.includes('mode')) {
        console.warn('chat_sessions.mode is not available yet. Run backend/chatbot_schema.sql to persist chat modes.');
        const retry = await supabase
          .from('chat_sessions')
          .insert([{ 
            user_id: user.value.id,
            title,
            provider
          }])
          .select()
          .single();

        data = retry.data;
        error = retry.error;
      }

      if (error) throw error;
      
      const newChat = {
        id: data.id,
        title: data.title,
        provider: data.provider,
        mode: data.mode || mode,
        messages: []
      };
      
      chats.value.unshift(newChat);
      activeChatId.value = newChat.id;
      return newChat;
    } catch (err) {
      console.error('Error creating chat session:', err);
      return null;
    }
  };

  // Add a message to a session
  const addMessage = async (sessionId, role, content) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert([{
          session_id: sessionId,
          role,
          content
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error adding message:', err);
      return null;
    }
  };

  // Update chat session title
  const updateChatTitle = async (sessionId, newTitle) => {
    try {
      const { error } = await supabase
        .from('chat_sessions')
        .update({ title: newTitle })
        .eq('id', sessionId);

      if (error) throw error;
      
      const chat = chats.value.find(c => c.id === sessionId);
      if (chat) chat.title = newTitle;
    } catch (err) {
      console.error('Error updating chat title:', err);
    }
  };

  // Delete a chat session
  const deleteChat = async (sessionId) => {
    try {
      // 1. Fetch attachments to delete physical files from Supabase Storage
      const { data: attachments } = await supabase
        .from('chat_attachments')
        .select('storage_path')
        .eq('session_id', sessionId);

      if (attachments && attachments.length > 0) {
        const filePaths = attachments.map(a => a.storage_path);
        const { error: storageError } = await supabase.storage
          .from('chat-files')
          .remove(filePaths);
          
        if (storageError) {
          console.error('Failed to delete physical files from storage:', storageError);
        }
      }

      // 2. Delete the session from DB (Messages & Attachments metadata are auto-deleted via CASCADE)
      const { error } = await supabase
        .from('chat_sessions')
        .delete()
        .eq('id', sessionId);

      if (error) throw error;
      
      chats.value = chats.value.filter(c => c.id !== sessionId);
      if (activeChatId.value === sessionId) {
        activeChatId.value = null;
      }
    } catch (err) {
      console.error('Error deleting chat:', err);
    }
  };

  return {
    chats,
    activeChatId,
    isFetchingChats,
    isFetchingMessages,
    fetchChats,
    fetchMessages,
    createChatSession,
    addMessage,
    updateChatTitle,
    deleteChat
  };
}
