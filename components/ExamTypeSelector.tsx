'use client';

import { ExamType } from '@/lib/types';

interface ExamTypeSelectorProps {
  selectedType: ExamType;
  onTypeChange: (type: ExamType) => void;
  isDisabled?: boolean;
}

const examTypes: { value: ExamType; label: string; description: string }[] = [
  {
    value: 'multiple-choice',
    label: 'Multiple Choice',
    description: '4 options per question, one correct answer',
  },
  {
    value: 'short-answer',
    label: 'Short Answer',
    description: 'Brief responses, 1-3 sentences',
  },
  {
    value: 'essay',
    label: 'Essay',
    description: 'Long-form responses with key points',
  },
  {
    value: 'practical',
    label: 'Practical',
    description: 'Application-based scenarios',
  },
  {
    value: 'mixed',
    label: 'Mixed Format',
    description: 'Combination of all types',
  },
];

export default function ExamTypeSelector({ 
  selectedType, 
  onTypeChange, 
  isDisabled = false 
}: ExamTypeSelectorProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-zinc-400">
        Exam Format
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {examTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => onTypeChange(type.value)}
            disabled={isDisabled}
            className={`
              p-3 text-left rounded-lg border transition-all duration-200
              ${selectedType === type.value
                ? 'border-zinc-400 bg-zinc-800'
                : 'border-zinc-700 bg-zinc-800/30 hover:border-zinc-600 hover:bg-zinc-800/50'}
              ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="flex items-center gap-2">
              <div className={`
                w-4 h-4 rounded-full border-2 flex items-center justify-center
                ${selectedType === type.value 
                  ? 'border-zinc-300' 
                  : 'border-zinc-600'}
              `}>
                {selectedType === type.value && (
                  <div className="w-2 h-2 rounded-full bg-zinc-300" />
                )}
              </div>
              <span className="font-medium text-zinc-200">{type.label}</span>
            </div>
            <p className="text-xs text-zinc-500 mt-1 ml-6">{type.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}


