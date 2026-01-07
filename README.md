# Skip the Fluff

AI-powered exam preparation tool that analyzes your course materials and generates comprehensive study guides with practice questions.

## Features

- **Upload Multiple Formats**: PDF, TXT, MD files or paste text directly
- **Client-Side Processing**: Files are parsed locally for privacy
- **Multiple Exam Types**: Multiple choice, short answer, essay, practical, or mixed
- **Comprehensive Analysis**: AI extracts all topics, concepts, and key terms
- **Practice Questions**: Generated questions match your exam format
- **Export to Markdown**: Download your study guide for offline use

## Getting Started

### 1. Get a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Copy the key

### 2. Set Up Environment

```bash
# Copy the example env file
cp .env.example .env.local

# Edit .env.local and add your API key
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI Model**: Google Gemini 2.5 Flash
- **PDF Parsing**: PDF.js (client-side)
- **Styling**: Tailwind CSS

## Usage

1. Upload your course materials (PDFs, notes, textbook chapters)
2. Select your exam format (multiple choice, essay, etc.)
3. Click "Generate Study Guide"
4. Review topics and practice questions
5. Export to Markdown for offline study

## Privacy

- All file processing happens in your browser
- Only extracted text is sent to the AI for analysis
- No user accounts or data storage required

## License

MIT
