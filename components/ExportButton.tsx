'use client';

import { StudyGuide } from '@/lib/types';

interface ExportButtonProps {
  guide: StudyGuide;
}

function generateMarkdown(guide: StudyGuide): string {
  let md = `# ${guide.title}\n\n`;
  md += `> ${guide.summary}\n\n`;
  md += `**Exam Format:** ${guide.examType.replace('-', ' ')}\n`;
  md += `**Total Topics:** ${guide.topics.length}\n`;
  md += `**Total Questions:** ${guide.totalQuestions}\n`;
  md += `**Generated:** ${new Date(guide.generatedAt).toLocaleDateString()}\n\n`;
  md += `---\n\n`;

  guide.topics.forEach((topic, topicIndex) => {
    md += `## ${topicIndex + 1}. ${topic.name}\n\n`;
    md += `**Importance:** ${topic.importance.toUpperCase()}\n\n`;
    md += `${topic.explanation}\n\n`;

    if (topic.subtopics.length > 0) {
      md += `**Subtopics:**\n`;
      topic.subtopics.forEach(sub => {
        md += `- ${sub}\n`;
      });
      md += `\n`;
    }

    md += `### Practice Questions\n\n`;
    
    topic.questions.forEach((q, qIndex) => {
      md += `**Q${qIndex + 1}.** ${q.question}\n\n`;
      
      if (q.options && q.options.length > 0) {
        q.options.forEach(opt => {
          md += `${opt}\n`;
        });
        md += `\n`;
      }
      
      md += `<details>\n`;
      md += `<summary>Show Answer</summary>\n\n`;
      md += `**Answer:** ${q.correctAnswer}\n\n`;
      if (q.explanation) {
        md += `**Explanation:** ${q.explanation}\n\n`;
      }
      md += `</details>\n\n`;
    });

    md += `---\n\n`;
  });

  return md;
}

export default function ExportButton({ guide }: ExportButtonProps) {
  const handleExport = () => {
    const markdown = generateMarkdown(guide);
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${guide.title.replace(/[^a-zA-Z0-9]/g, '_')}_StudyGuide.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 
                 border border-zinc-600 rounded-lg text-zinc-200 text-sm font-medium
                 transition-colors"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      Export as Markdown
    </button>
  );
}


