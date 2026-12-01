import { ref } from 'vue';
import { BACKEND_ENABLED, BACKEND_DISABLED_MESSAGE } from '../config';

export function useFileUpload() {
  const selectedFiles = ref([]);
  const isUploading = ref(false);

  const addFiles = (files) => {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // Limit to 10MB
      if (file.size > 10 * 1024 * 1024) {
        alert(`File ${file.name} is too large. Maximum size is 10MB.`);
        continue;
      }
      // Check if already added
      if (!selectedFiles.value.some(f => f.name === file.name && f.size === file.size)) {
        selectedFiles.value.push(file);
      }
    }
  };

  const removeFile = (index) => {
    selectedFiles.value.splice(index, 1);
  };

  const clearFiles = () => {
    selectedFiles.value = [];
  };

  const uploadFiles = async (sessionId) => {
    if (selectedFiles.value.length === 0) return null;

    if (!BACKEND_ENABLED) {
      alert(BACKEND_DISABLED_MESSAGE);
      return null;
    }

    isUploading.value = true;
    const formData = new FormData();
    formData.append('sessionId', sessionId);

    selectedFiles.value.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await fetch('http://localhost:3001/api/chat/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to upload files');
      }

      const data = await response.json();
      return data; // { files: [...], fileContents: [...] }
    } catch (error) {
      console.error('Upload Error:', error);
      alert(`Upload failed: ${error.message}`);
      return null;
    } finally {
      isUploading.value = false;
    }
  };

  return {
    selectedFiles,
    isUploading,
    addFiles,
    removeFile,
    clearFiles,
    uploadFiles
  };
}
