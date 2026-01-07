'use client';

import { AnalysisStage } from '@/lib/types';

interface AnalysisProgressProps {
  stage: AnalysisStage;
  error?: string;
}

const stages = [
  { key: 'extracting', label: 'Extracting content', icon: '📄' },
  { key: 'analyzing', label: 'Analyzing topics', icon: '🔍' },
  { key: 'generating', label: 'Generating questions', icon: '✨' },
];

export default function AnalysisProgress({ stage, error }: AnalysisProgressProps) {
  if (stage === 'idle') return null;

  if (stage === 'error') {
    return (
      <div className="p-6 bg-red-900/10 border border-red-800/50 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <h3 className="font-medium text-red-400">Analysis Failed</h3>
            <p className="text-sm text-red-400/80 mt-1">{error || 'An unexpected error occurred'}</p>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'complete') {
    return (
      <div className="p-6 bg-emerald-900/10 border border-emerald-800/50 rounded-lg">
        <div className="flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <div>
            <h3 className="font-medium text-emerald-400">Analysis Complete</h3>
            <p className="text-sm text-emerald-400/80">Your study guide is ready below</p>
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = stages.findIndex(s => s.key === stage);

  return (
    <div className="p-6 bg-zinc-800/50 border border-zinc-700 rounded-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-6 h-6 border-2 border-zinc-500 border-t-zinc-200 rounded-full animate-spin" />
        <span className="text-zinc-300 font-medium">Analyzing your material...</span>
      </div>

      <div className="space-y-3">
        {stages.map((s, index) => {
          const isActive = s.key === stage;
          const isComplete = index < currentIndex;
          const isPending = index > currentIndex;

          return (
            <div key={s.key} className="flex items-center gap-3">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm
                ${isComplete ? 'bg-emerald-900/50 text-emerald-400' : ''}
                ${isActive ? 'bg-zinc-700 text-zinc-200' : ''}
                ${isPending ? 'bg-zinc-800 text-zinc-600' : ''}
              `}>
                {isComplete ? '✓' : s.icon}
              </div>
              <span className={`
                text-sm
                ${isComplete ? 'text-emerald-400' : ''}
                ${isActive ? 'text-zinc-200' : ''}
                ${isPending ? 'text-zinc-600' : ''}
              `}>
                {s.label}
                {isActive && <span className="ml-2 animate-pulse">...</span>}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-zinc-500 mt-6">
        This may take a minute depending on the size of your material
      </p>
    </div>
  );
}


