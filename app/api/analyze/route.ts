import Groq from 'groq-sdk';
import { NextRequest, NextResponse } from 'next/server';
import { buildAnalysisPrompt, parseStudyGuideResponse } from '@/lib/gemini';
import { AnalyzeRequest, AnalyzeResponse } from '@/lib/types';

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request: NextRequest): Promise<NextResponse<AnalyzeResponse>> {
  try {
    // Validate API key
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'API key not configured. Please set GROQ_API_KEY in .env.local' },
        { status: 500 }
      );
    }

    // Parse request body
    const body: AnalyzeRequest = await request.json();
    const { content, examType, questionsPerTopic = 5 } = body;

    // Validate input
    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'No content provided for analysis.' },
        { status: 400 }
      );
    }

    if (!examType) {
      return NextResponse.json(
        { success: false, error: 'Exam type is required.' },
        { status: 400 }
      );
    }

    // Build the analysis prompt
    const prompt = buildAnalysisPrompt(content, examType, questionsPerTopic);

    console.log('Sending request to Groq API...');
    console.log('Content length:', content.length, 'characters');

    // Use Llama 3.3 70B for best quality analysis
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert educational content analyzer. Output ONLY valid JSON, no other text.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.5,
      max_tokens: 8000,
    });

    const responseText = completion.choices[0]?.message?.content;
    
    if (!responseText) {
      throw new Error('No response received from AI');
    }

    console.log('Received response from Groq API');

    // Parse the response into our StudyGuide structure
    const studyGuide = parseStudyGuideResponse(responseText);

    return NextResponse.json({
      success: true,
      data: studyGuide,
    });

  } catch (error) {
    console.error('Error in analyze API:', error);
    
    // Get the actual error message
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Full error message:', errorMessage);
    
    // Handle specific error types
    if (errorMessage.includes('Invalid API Key') || errorMessage.includes('401')) {
      return NextResponse.json(
        { success: false, error: 'Invalid API key. Please check your GROQ_API_KEY.' },
        { status: 401 }
      );
    }
    
    if (errorMessage.includes('rate_limit') || errorMessage.includes('429')) {
      return NextResponse.json(
        { success: false, error: 'Rate limited. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    // Return the actual error for debugging
    return NextResponse.json(
      { success: false, error: `Error: ${errorMessage}` },
      { status: 500 }
    );
  }
}
