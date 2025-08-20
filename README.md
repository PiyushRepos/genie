
# Genie

> Genie is an AI-powered chat assistant that answers your queries using uploaded PDF files, raw text, or website links. Built with Next.js, LangChain, Google Generative AI, Qdrant, and Radix UI, Genie provides fast, context-aware responses with support for multiple AI models.

## Features

- **Chat with AI**: Ask questions and get answers based on your uploaded documents, pasted text, or provided website links.
- **Multi-Model Support**: Choose between Gemini 2.0 Flash, GPT-4o, and Deepseek R1 for your chat experience.
- **Streaming Responses**: Enjoy real-time, streaming answers for a smooth conversational experience.
- **Contextual Retrieval**: Genie uses vector search to find the most relevant information from your data sources.
- **Modern UI**: Built with Radix UI and Tailwind CSS for a clean, responsive interface.

## Getting Started

1. **Install dependencies**:
	```bash
	npm install
	```
2. **Run the development server**:
	```bash
	npm run dev
	```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Upload a PDF, paste raw text, or provide a website link** using the chat interface.
2. **Enter your name** to personalize your experience.
3. **Ask questions** about your uploaded content. Genie will retrieve relevant context and answer using your selected AI model.

## Tech Stack

- [Next.js](https://nextjs.org/)
- [LangChain](https://js.langchain.com/)
- [Google Generative AI](https://ai.google.dev/)
- [Qdrant Vector Store](https://qdrant.tech/)
- [Radix UI](https://www.radix-ui.com/)
- [Tailwind CSS](https://tailwindcss.com/)

## Project Structure

- `app/` - Next.js app directory (API routes, pages, layouts)
- `components/ai-elements/` - Custom chat and UI components
- `public/uploads/` - Uploaded files
- `lib/` - Utility functions

## Contributing

Pull requests and feedback are welcome! Please open an issue to discuss your ideas or report bugs.

