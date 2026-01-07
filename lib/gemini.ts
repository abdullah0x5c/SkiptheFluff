import { ExamType, StudyGuide } from './types';

/**
 * Build the comprehensive prompt for topic extraction and question generation
 */
export function buildAnalysisPrompt(content: string, examType: ExamType, questionsPerTopic: number = 5): string {
  const examTypeDescriptions: Record<ExamType, string> = {
    'multiple-choice': 'multiple choice questions with 4 options (A, B, C, D) where only one is correct',
    'essay': 'essay questions that require detailed written responses with key points to address',
    'short-answer': 'short answer questions requiring 1-3 sentence responses',
    'practical': 'practical/application-based questions with real-world scenarios and step-by-step solutions',
    'mixed': 'a mix of multiple choice, short answer, and essay questions'
  };

  return `You are an expert educational content analyzer. Analyze the course material and create a study guide.

IMPORTANT: Output ONLY a valid JSON object. No explanations, no markdown, no text before or after the JSON.

Create a study guide for a ${examType.replace('-', ' ')} exam with:
- All important topics from the material
- ${questionsPerTopic} practice questions per topic as ${examTypeDescriptions[examType]}

JSON Structure (output exactly this format):
{
  "title": "Study Guide: [Subject Name]",
  "summary": "Brief overview of the material",
  "topics": [
    {
      "id": "topic-1",
      "name": "Topic Name",
      "importance": "critical",
      "explanation": "Why this topic matters",
      "subtopics": ["Subtopic 1", "Subtopic 2"],
      "questions": [
        {
          "id": "q-1-1",
          "type": "${examType}",
          "question": "Question text",
          "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
          "correctAnswer": "Correct answer",
          "explanation": "Why this is correct"
        }
      ]
    }
  ],
  "totalQuestions": 0,
  "examType": "${examType}",
  "generatedAt": "${new Date().toISOString()}"
}

For essay/short-answer questions, omit "options" field.
Importance levels: "critical", "high", or "medium".

COURSE MATERIAL:
${content}

OUTPUT JSON ONLY:`;
}

/**
 * Parse and validate the AI response
 */
export function parseStudyGuideResponse(responseText: string): StudyGuide {
  try {
    let jsonStr = responseText.trim();
    
    // Remove markdown code blocks if present
    const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
      jsonStr = codeBlockMatch[1].trim();
    }
    
    // Find the JSON object - look for {"title" pattern
    const jsonStartIndex = jsonStr.indexOf('{"title"');
    if (jsonStartIndex === -1) {
      // Try alternate: find first { followed by "
      const altStart = jsonStr.indexOf('{');
      if (altStart !== -1) {
        jsonStr = jsonStr.substring(altStart);
      }
    } else {
      jsonStr = jsonStr.substring(jsonStartIndex);
    }
    
    // Find matching closing brace
    let braceCount = 0;
    let endIndex = -1;
    for (let i = 0; i < jsonStr.length; i++) {
      if (jsonStr[i] === '{') braceCount++;
      if (jsonStr[i] === '}') braceCount--;
      if (braceCount === 0 && jsonStr[i] === '}') {
        endIndex = i + 1;
        break;
      }
    }
    
    if (endIndex > 0) {
      jsonStr = jsonStr.substring(0, endIndex);
    }
    
    // Parse the JSON
    const parsed = JSON.parse(jsonStr);
    
    // Validate required fields
    if (!parsed.title || !parsed.topics || !Array.isArray(parsed.topics)) {
      throw new Error('Invalid study guide structure');
    }
    
    // Ensure all topics have required fields
    parsed.topics = parsed.topics.map((topic: Record<string, unknown>, index: number) => ({
      id: topic.id || `topic-${index + 1}`,
      name: topic.name || 'Unnamed Topic',
      importance: topic.importance || 'medium',
      explanation: topic.explanation || '',
      subtopics: Array.isArray(topic.subtopics) ? topic.subtopics : [],
      questions: Array.isArray(topic.questions) ? topic.questions.map((q: Record<string, unknown>, qIndex: number) => ({
        id: q.id || `q-${index + 1}-${qIndex + 1}`,
        type: q.type || parsed.examType,
        question: q.question || '',
        options: Array.isArray(q.options) ? q.options : undefined,
        correctAnswer: q.correctAnswer || '',
        explanation: q.explanation || ''
      })) : []
    }));
    
    // Calculate total questions if not provided
    if (!parsed.totalQuestions) {
      parsed.totalQuestions = parsed.topics.reduce(
        (sum: number, topic: { questions: unknown[] }) => sum + topic.questions.length, 
        0
      );
    }
    
    return parsed as StudyGuide;
  } catch (error) {
    console.error('Error parsing study guide response:', error);
    console.error('Raw response:', responseText.substring(0, 500));
    throw new Error('Failed to parse AI response. Please try again.');
  }
}
