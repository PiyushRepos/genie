import { NextRequest } from 'next/server';
import fs from 'fs/promises';
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";

export async function POST(req: NextRequest) {
    const { formData, currentUser } = await req.json();

    if (!currentUser.name || !currentUser.collectionName) {
        return new Response('Missing user information', {
            status: 400
        });
    }

    const pdfFile = formData?.file as File;
    const rawText = formData?.rawText as string;
    const websiteLink = formData?.['website-link'] as string;

    const dataSource = [pdfFile, rawText, websiteLink].filter(source => source);

    const filePath = `./public//uploads/${pdfFile.name}`;
    fs.writeFile(filePath, Buffer.from(await pdfFile.arrayBuffer()));

    const loader = new PDFLoader(filePath);
    let docs = await loader.load();

    docs = docs.map(doc => {
        return {
            ...doc,
            metadata: {
                ...doc.metadata,
                user_id: currentUser.id,
                created_at: new Date().toISOString(),
            },
        };
    });

    const embeddings = new GoogleGenerativeAIEmbeddings({
        apiKey: process.env.GOOGLE_API_KEY,
        modelName: "embedding-001",
    });

    await QdrantVectorStore.fromDocuments(docs, embeddings, {
        apiKey: process.env.QDRANT_API_KEY,
        url: process.env.QDRANT_URL,
        collectionName: `${currentUser.name}/${currentUser.id}/genie-collection`
    });
    // Process the PDF file and currentUser information as needed

    return new Response('Document uploaded and processed successfully', {
        status: 200
    });
}