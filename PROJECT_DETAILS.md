# The Gemini Blitz - Submission Details

## Project: Multimodal Learning Assistant for Deaf & Mute Students

**Team Members**: [Please Fill In Names]

### 1. Solution Summary
Our project is an AI-powered educational platform designed specifically for deaf and mute students. Traditional learning management systems rely heavily on audio and text, often leaving these students behind. Our solution bridges this gap using a multimodal approach powered by Google's Gemini models.

**Key Features**:
*   **Sign Language Analysis (Vision)**: Uses Gemini Vision to analyze webcam input, detecting sign language gestures in real-time and providing corrective feedback.
*   **Voice-to-Text Learning (Audio)**: Converts spoken teacher lectures into real-time text with "Smart Simplification" - difficult words are auto-detected and explained with simple definitions and examples using Gemini.
*   **Emotion Monitoring (Vision)**: Continuously analyzes the student's facial expressions during lessons. If confusion or frustration is detected, the system automatically pauses and triggers a "simpler explanation" workflow.
*   **Dynamic Tutorials**: Generates custom learning content on-the-fly based on user interests.

### 2. Tech Stack
*   **Frontend**: Next.js 15, React 19, Tailwind CSS, Lucide React
*   **AI Integration**: Google Generative AI SDK (`@google/generative-ai`)
*   **Models Used**:
    *   `gemini-1.5-flash`: For high-speed text generation, chat, and keyword extraction.
    *   `gemini-flash-latest` (Vision): For analyzing sign language images and emotion detection.

### 3. Prompt Engineering Strategy
We optimized our prompts for educational clarity and structured data output.

*   **Role Prompting**: We assign Gemini specific expert personas (e.g., *"You are an expert ASL instructor..."*) to align the tone and accuracy of responses.
*   **Structured Output (JSON)**: All integration points enforce JSON output formats. This allows our frontend to reliably parse AI responses into UI components (like flashcards, quizzes, and feedback widgets) without parsing complex markdown.
*   **Context-Aware Adaptation**:
    *   *For Explanations*: We include usage history (e.g., `previousAttempts > 0`) in the prompt. If a student didn't understand the first time, Gemini is instructed to use clearer analogies and simpler vocabulary.
    *   *For Sign Analysis*: The prompt explicitly guides the model to look for hand shape, palm orientation, and movement, mirroring how human interpreters analyze signs.

### 4. How to Run
1.  Clone the repository.
2.  Install dependencies: `npm install`
3.  Set up `.env.local` with `NEXT_PUBLIC_GEMINI_API_KEY`.
4.  Run development server: `npm run dev`
