'use client';

import { useState, useRef, useCallback } from 'react';
import { extractTextFromFile, formatFileSize } from '@/lib/pdf-parser';
import { UploadedFile } from '@/lib/types';

interface FileUploaderProps {
  onContentExtracted: (content: string, files: UploadedFile[]) => void;
  isDisabled?: boolean;
}

export default function FileUploader({ onContentExtracted, isDisabled = false }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [textContent, setTextContent] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(async (fileList: FileList | File[]) => {
    setIsExtracting(true);
    setError(null);
    
    const newFiles: UploadedFile[] = [];
    let combinedContent = textContent;

    try {
      for (const file of Array.from(fileList)) {
        const content = await extractTextFromFile(file);
        newFiles.push({
          name: file.name,
          size: file.size,
          type: file.type,
          content,
        });
        combinedContent += (combinedContent ? '\n\n---\n\n' : '') + `## ${file.name}\n\n${content}`;
      }

      const updatedFiles = [...files, ...newFiles];
      setFiles(updatedFiles);
      setTextContent(combinedContent);
      onContentExtracted(combinedContent, updatedFiles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process files');
    } finally {
      setIsExtracting(false);
    }
  }, [files, textContent, onContentExtracted]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isDisabled) setIsDragging(true);
  }, [isDisabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isDisabled && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  }, [isDisabled, processFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  }, [processFiles]);

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setTextContent(newText);
    onContentExtracted(newText, files);
  }, [files, onContentExtracted]);

  const removeFile = useCallback((index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newContent = newFiles.map(f => `## ${f.name}\n\n${f.content}`).join('\n\n---\n\n');
    setFiles(newFiles);
    setTextContent(newContent);
    onContentExtracted(newContent, newFiles);
  }, [files, onContentExtracted]);

  const clearAll = useCallback(() => {
    setFiles([]);
    setTextContent('');
    setError(null);
    onContentExtracted('', []);
  }, [onContentExtracted]);

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isDisabled && fileInputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-all duration-200 ease-in-out
          ${isDragging 
            ? 'border-zinc-400 bg-zinc-800/50' 
            : 'border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/30'}
          ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.txt,.md,text/*"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isDisabled}
        />
        
        {isExtracting ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-zinc-500 border-t-zinc-200 rounded-full animate-spin" />
            <p className="text-zinc-400">Extracting text...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <svg className="w-10 h-10 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <div>
              <p className="text-zinc-300 font-medium">Drop files here or click to upload</p>
              <p className="text-zinc-500 text-sm mt-1">PDF, TXT, MD files supported</p>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-900/20 border border-red-800 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Uploaded Files List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-zinc-400">Uploaded Files</h3>
            <button
              onClick={clearAll}
              disabled={isDisabled}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors disabled:opacity-50"
            >
              Clear all
            </button>
          </div>
          <div className="space-y-1">
            {files.map((file, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-2 bg-zinc-800/50 rounded-lg"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <svg className="w-4 h-4 text-zinc-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-sm text-zinc-300 truncate">{file.name}</span>
                  <span className="text-xs text-zinc-500">({formatFileSize(file.size)})</span>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  disabled={isDisabled}
                  className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Text Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-zinc-400">
          Or paste your content directly
        </label>
        <textarea
          value={textContent}
          onChange={handleTextChange}
          disabled={isDisabled}
          placeholder="Paste your lecture notes, textbook content, or study material here..."
          className={`
            w-full h-40 p-4 bg-zinc-900 border border-zinc-700 rounded-lg
            text-zinc-200 placeholder-zinc-600 resize-none
            focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500
            transition-colors disabled:opacity-50
          `}
        />
        <p className="text-xs text-zinc-500">
          {textContent.length.toLocaleString()} characters
        </p>
      </div>
    </div>
  );
}


