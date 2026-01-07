'use client';

import { useState } from 'react';
import { StudyGuide as StudyGuideType, Topic, Question } from '@/lib/types';

interface StudyGuideProps {
  guide: StudyGuideType;
}

function QuestionCard({ question, index }: { question: Question; index: number }) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div className="p-4 bg-zinc-800/30 rounded-lg border border-zinc-700/50">
      <div className="flex items-start gap-3">
        <span className="text-xs font-mono text-zinc-500 mt-1">Q{index + 1}</span>
        <div className="flex-1 space-y-3">
          <p className="text-zinc-200">{question.question}</p>
          
          {/* Multiple choice options */}
          {question.options && question.options.length > 0 && (
            <div className="space-y-1 ml-2">
              {question.options.map((option, i) => (
                <div key={i} className="text-sm text-zinc-400">
                  {option}
                </div>
              ))}
            </div>
          )}

          {/* Show/Hide Answer Button */}
          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1"
          >
            <svg 
              className={`w-4 h-4 transition-transform ${showAnswer ? 'rotate-90' : ''}`} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            {showAnswer ? 'Hide' : 'Show'} Answer
          </button>

          {/* Answer */}
          {showAnswer && (
            <div className="p-3 bg-zinc-900/50 rounded border border-zinc-700/30 space-y-2">
              <div>
                <span className="text-xs font-medium text-emerald-500 uppercase tracking-wide">Answer</span>
                <p className="text-zinc-200 mt-1">{question.correctAnswer}</p>
              </div>
              {question.explanation && (
                <div>
                  <span className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Explanation</span>
                  <p className="text-zinc-400 text-sm mt-1">{question.explanation}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TopicSection({ topic, index }: { topic: Topic; index: number }) {
  const [isExpanded, setIsExpanded] = useState(index === 0);

  const importanceColors = {
    critical: 'bg-red-900/30 text-red-400 border-red-800/50',
    high: 'bg-amber-900/30 text-amber-400 border-amber-800/50',
    medium: 'bg-blue-900/30 text-blue-400 border-blue-800/50',
  };

  return (
    <div className="border border-zinc-700/50 rounded-lg overflow-hidden">
      {/* Topic Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between bg-zinc-800/50 hover:bg-zinc-800/70 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-lg font-mono text-zinc-500">{String(index + 1).padStart(2, '0')}</span>
          <div className="text-left">
            <h3 className="font-medium text-zinc-100">{topic.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs px-2 py-0.5 rounded border ${importanceColors[topic.importance]}`}>
                {topic.importance}
              </span>
              <span className="text-xs text-zinc-500">
                {topic.questions.length} questions
              </span>
            </div>
          </div>
        </div>
        <svg 
          className={`w-5 h-5 text-zinc-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Topic Content */}
      {isExpanded && (
        <div className="p-4 space-y-4 border-t border-zinc-700/50">
          {/* Explanation */}
          <div>
            <p className="text-zinc-400 text-sm">{topic.explanation}</p>
          </div>

          {/* Subtopics */}
          {topic.subtopics.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2">Subtopics</h4>
              <div className="flex flex-wrap gap-2">
                {topic.subtopics.map((subtopic, i) => (
                  <span key={i} className="text-xs px-2 py-1 bg-zinc-800 rounded text-zinc-400">
                    {subtopic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Questions */}
          <div className="space-y-3">
            <h4 className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Practice Questions</h4>
            {topic.questions.map((question, i) => (
              <QuestionCard key={question.id} question={question} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudyGuide({ guide }: StudyGuideProps) {
  const [expandAll, setExpandAll] = useState(false);

  const criticalCount = guide.topics.filter(t => t.importance === 'critical').length;
  const highCount = guide.topics.filter(t => t.importance === 'high').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-zinc-700/50 pb-6">
        <h2 className="text-2xl font-semibold text-zinc-100">{guide.title}</h2>
        <p className="text-zinc-400 mt-2">{guide.summary}</p>
        
        {/* Stats */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="text-sm">
            <span className="text-zinc-500">Topics: </span>
            <span className="text-zinc-200">{guide.topics.length}</span>
          </div>
          <div className="text-sm">
            <span className="text-zinc-500">Questions: </span>
            <span className="text-zinc-200">{guide.totalQuestions}</span>
          </div>
          <div className="text-sm">
            <span className="text-zinc-500">Format: </span>
            <span className="text-zinc-200 capitalize">{guide.examType.replace('-', ' ')}</span>
          </div>
          {criticalCount > 0 && (
            <div className="text-sm">
              <span className="text-red-400">{criticalCount} critical</span>
            </div>
          )}
          {highCount > 0 && (
            <div className="text-sm">
              <span className="text-amber-400">{highCount} high priority</span>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-end">
        <button
          onClick={() => setExpandAll(!expandAll)}
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          {expandAll ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {/* Topics */}
      <div className="space-y-4">
        {guide.topics.map((topic, index) => (
          <TopicSection 
            key={topic.id} 
            topic={topic} 
            index={index}
          />
        ))}
      </div>
    </div>
  );
}


