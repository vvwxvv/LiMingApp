/* uploadSupport - config, copy, formatting helpers and the two small hooks the
   upload component needs. Split out of FileUploadComponent.jsx (1k lines) so that
   file is the UI and the network flow, not also the plumbing. */
import { useCallback, useEffect, useRef, useState } from "react";
import { IMAGE_UPLOAD_RULES } from "@/utils/imageUploadRules";
import { getSystemLabel } from "@/modules/manager/components/labels/manager_system_labels";

const DEFAULT_CONFIG = {
  // WEBP only, 800 KB max — see src/utils/imageUploadRules.js.
  ALLOWED_TYPES: [IMAGE_UPLOAD_RULES.MIME_TYPE],
  MAX_SIZE: IMAGE_UPLOAD_RULES.MAX_BYTES,
  UPLOAD_TIMEOUT: 30000, // 30 seconds
  PROGRESS_INTERVAL: 300, // 300ms
  ANIMATION_DELAY: 1500, // 1.5s
};

// Function to get validation messages using system labels
const getValidationMessages = (isCn) => ({
  typeNotAllowed: getSystemLabel('typeNotAllowed', isCn),
  sizeExceeded: getSystemLabel('sizeExceeded', isCn),
  emptyFile: getSystemLabel('emptyFile', isCn),
  uploadFailed: getSystemLabel('uploadFailed', isCn),
  uploadTimeout: getSystemLabel('uploadTimeout', isCn),
  uploading: getSystemLabel('uploading', isCn),
  uploadSuccessful: getSystemLabel('uploadSuccessful', isCn),
  uploadFailedStatus: getSystemLabel('uploadFailedStatus', isCn),
  dropOrClick: getSystemLabel('dropOrClick', isCn),
  chooseFile: getSystemLabel('chooseFile', isCn),
  uploadAnother: getSystemLabel('uploadAnother', isCn),
  tryAgain: getSystemLabel('tryAgain', isCn),
  requirements: getSystemLabel('requirements', isCn),
  maxSize: getSystemLabel('maxSize', isCn),
  allowedFormats: getSystemLabel('allowedFormats', isCn),
  secureUpload: getSystemLabel('secureUpload', isCn),
  dragAndDrop: getSystemLabel('dragAndDrop', isCn),
  file: getSystemLabel('file', isCn),
  size: getSystemLabel('size', isCn),
  type: getSystemLabel('type', isCn),
  date: getSystemLabel('date', isCn),
  fileUrl: getSystemLabel('fileUrl', isCn),
  clickToCopy: getSystemLabel('clickToCopy', isCn),
  copied: getSystemLabel('copied', isCn),
  startUpload: getSystemLabel('startUpload', isCn),
  cancelSelection: getSystemLabel('cancelSelection', isCn),
  readyToUpload: getSystemLabel('readyToUpload', isCn),
  clickUploadButton: getSystemLabel('clickUploadButton', isCn),
  multipleFilesSupported: getSystemLabel('multipleFilesSupported', isCn),
});

// Utility functions
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatMessage = (template, variables = {}) => {
  return template.replace(/\{(\w+)\}/g, (match, key) => variables[key] || match);
};

// Custom hooks
const useClipboard = () => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = useCallback(async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch (err) {
      console.error('Failed to copy text:', err);
      return false;
    }
  }, []);

  return { copyToClipboard, copied };
};

const useUploadProgress = () => {
  const [progress, setProgress] = useState(0);
  const progressIntervalRef = useRef(null);

  const startProgress = useCallback(() => {
    setProgress(0);
    progressIntervalRef.current = setInterval(() => {
      setProgress(prev => {
        const next = prev + Math.random() * 15 + 5;
        return Math.min(next, 85);
      });
    }, DEFAULT_CONFIG.PROGRESS_INTERVAL);
  }, []);

  const completeProgress = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    setProgress(100);
  }, []);

  const resetProgress = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    setProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  return { progress, startProgress, completeProgress, resetProgress };
};

// Main component
export { DEFAULT_CONFIG, getValidationMessages, formatFileSize, formatMessage, useClipboard, useUploadProgress };
