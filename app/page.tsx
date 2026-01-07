'use client';

import { useState, useCallback } from 'react';
import FileUploader from '@/components/FileUploader';
import ExamTypeSelector from '@/components/ExamTypeSelector';
import AnalysisProgress from '@/components/AnalysisProgress';
import StudyGuide from '@/components/StudyGuide';
import ExportButton from '@/components/ExportButton';
import { ExamType, AnalysisStage, StudyGuide as StudyGuideType, UploadedFile } from '@/lib/types';

export default function Home() {
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [examType, setExamType] = useState<ExamType>('multiple-choice');
  const [stage, setStage] = useState<AnalysisStage>('idle');
  const [error, setError] = useState<string>('');
  const [studyGuide, setStudyGuide] = useState<StudyGuideType | null>(null);

  const handleContentExtracted = useCallback((extractedContent: string, uploadedFiles: UploadedFile[]) => {
    setContent(extractedContent);
    setFiles(uploadedFiles);
    // Reset study guide if content changes
    if (studyGuide) {
      setStudyGuide(null);
      setStage('idle');
    }
  }, [studyGuide]);

  const handleAnalyze = async () => {
    if (!content.trim()) {
      setError('Please upload a file or paste some content to analyze.');
      setStage('error');
      return;
    }

    setStage('extracting');
    setError('');
    setStudyGuide(null);

    try {
      // Simulate extraction stage (content is already extracted)
      await new Promise(resolve => setTimeout(resolve, 500));
      setStage('analyzing');

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          examType,
          questionsPerTopic: 5,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Analysis failed');
      }

      setStage('generating');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStudyGuide(result.data);
      setStage('complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setStage('error');
    }
  };

  const handleReset = () => {
    setContent('');
    setFiles([]);
    setStudyGuide(null);
    setStage('idle');
    setError('');
  };

  const isAnalyzing = stage === 'extracting' || stage === 'analyzing' || stage === 'generating';

  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">
                Skip the Fluff
              </h1>
              <p className="text-sm text-zinc-500 mt-0.5">
                AI-powered exam preparation
              </p>
            </div>
            {studyGuide && (
              <button
                onClick={handleReset}
                className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Start over
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {!studyGuide ? (
          <div className="space-y-8">
            {/* Instructions */}
            <section>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Upload your course material and select your exam format. 
                The AI will analyze everything and generate a comprehensive study guide 
                with practice questions tailored to your exam type.
              </p>
            </section>

            {/* File Upload */}
            <section>
              <FileUploader 
                onContentExtracted={handleContentExtracted}
                isDisabled={isAnalyzing}
              />
            </section>

            {/* Exam Type Selection */}
            <section>
              <ExamTypeSelector
                selectedType={examType}
                onTypeChange={setExamType}
                isDisabled={isAnalyzing}
              />
            </section>

            {/* Analysis Progress */}
            {stage !== 'idle' && (
              <section>
                <AnalysisProgress stage={stage} error={error} />
              </section>
            )}

            {/* Analyze Button */}
            {stage === 'idle' && (
              <section>
                <button
                  onClick={handleAnalyze}
                  disabled={!content.trim() || isAnalyzing}
                  className={`
                    w-full py-3 px-4 rounded-lg font-medium text-sm
                    transition-all duration-200
                    ${content.trim()
                      ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}
                  `}
                >
                  Generate Study Guide
                </button>
                {!content.trim() && (
                  <p className="text-xs text-zinc-600 text-center mt-2">
                    Upload or paste content to continue
                  </p>
                )}
              </section>
            )}

            {/* Retry Button for Errors */}
            {stage === 'error' && (
              <section>
                <button
                  onClick={handleAnalyze}
                  className="w-full py-3 px-4 rounded-lg font-medium text-sm
                           bg-zinc-100 text-zinc-900 hover:bg-white transition-colors"
                >
                  Try Again
                </button>
              </section>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Export Button */}
            <div className="flex justify-end">
              <ExportButton guide={studyGuide} />
            </div>

            {/* Study Guide */}
            <StudyGuide guide={studyGuide} />

            {/* Bottom Actions */}
            <div className="flex justify-center pt-6 border-t border-zinc-800">
              <button
                onClick={handleReset}
                className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Analyze different material
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-zinc-800 mt-auto">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <p className="text-xs text-zinc-600 text-center">
            Your content is processed securely. Files are analyzed locally, only text is sent for AI analysis.
          </p>
        </div>
      </footer>
    </main>
  );
}
