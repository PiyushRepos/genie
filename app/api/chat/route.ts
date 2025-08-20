import { streamText, UIMessage, convertToModelMessages } from 'ai';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
    const {
        messages,
        model,
        formData,
        userQuery
    }: { messages: UIMessage[]; model: string; formData: FormData, userQuery: string } =
        await req.json();

    const embeddings = new GoogleGenerativeAIEmbeddings({
        apiKey: process.env.GOOGLE_API_KEY,
        modelName: "embedding-001",
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
        apiKey: process.env.QDRANT_API_KEY,
        url: process.env.QDRANT_URL,
        collectionName: 'genie-collection',
    });

    const retriever = vectorStore.asRetriever({
        k: 4,
    });

    const relevantChunks = await retriever.invoke(userQuery);

    console.log('Relevant chunks:', relevantChunks);
    const result = streamText({
        model: model,
        temperature: 0.7,
        messages: convertToModelMessages(messages),
        system: `You are an AI assistant who helps resolving user query based on the context available to you from a PDF file with the content and page number.
        Only ans based on the available context.

        CONTEXT:
        ${relevantChunks.map(chunk => `- ${chunk.pageContent}`).join('\n\n')}
        `,
    });

    return result.toUIMessageStreamResponse({
        sendSources: true,
        sendReasoning: true,
    });
}