'use client';

import {
    Conversation,
    ConversationContent,
    ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent } from '@/components/ai-elements/message';
import {
    PromptInput,
    PromptInputButton,
    PromptInputModelSelect,
    PromptInputModelSelectContent,
    PromptInputModelSelectItem,
    PromptInputModelSelectTrigger,
    PromptInputModelSelectValue,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputToolbar,
    PromptInputTools,
} from '@/components/ai-elements/prompt-input';
import { useEffect, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { Response } from '@/components/ai-elements/response';
import { Loader2, Plus } from 'lucide-react';
import {
    Source,
    Sources,
    SourcesContent,
    SourcesTrigger,
} from '@/components/ai-elements/source';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Reasoning,
    ReasoningContent,
    ReasoningTrigger,
} from '@/components/ai-elements/reasoning';
import { Loader } from '@/components/ai-elements/loader';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label"
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';

const models = [
    {
        name: "Gemini 2.0 Flash",
        value: "google/gemini-2.0-flash"
    },
    {
        name: 'GPT 4o',
        value: 'openai/gpt-4o',
    },
    {
        name: 'Deepseek R1',
        value: 'deepseek/deepseek-r1',
    },
];

const Chat = () => {
    const [input, setInput] = useState('');
    const [model, setModel] = useState<string>(models[0].value);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showUsernameDialog, setShowUsernameDialog] = useState(false);
    const { messages, sendMessage, status } = useChat();

    const localCurrentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const [currentUser, setCurrentUser] = useState({
        name: localCurrentUser.name ?? null,
        collectionName: localCurrentUser.collectionName ?? null,
        sources: localCurrentUser.sources ??
        {
            file: localCurrentUser.file ?? null,
            websiteLinks: localCurrentUser.websiteLinks ?? '',
            rawTexts: localCurrentUser.rawTexts ?? ''
        }
    })
    const [uploadedFile, setUploadedFile] = useState<File | null>(currentUser.sources.file || null);
    const [uploadedRawText, setUploadedRawText] = useState<string | null>(currentUser.sources.rawText || null);
    const [uploadedWebsiteLink, setUploadedWebsiteLink] = useState<string | null>(currentUser.sources.websiteLink || null);

    const handleShowUsernameDialog = () => {
        if (!currentUser.name?.trim()) {
            setShowUsernameDialog(true);
            toast.error('Please enter your name to continue', {
                className: "text-sm"
            });
            return null;
        } else {
            setShowUsernameDialog(false);
        }
    }

    const formData = new FormData();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            sendMessage(
                { text: input },
                {
                    body: {
                        model: model,
                        userQuery: input
                    },
                },
            );
            setInput('');
        }
    };

    const handleNewUser = (e: React.FormEvent) => {
        e.preventDefault()
        if (!handleShowUsernameDialog()) return
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        setShowUsernameDialog(false);
    }

    const handleDataSourceSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const file = formData.get('file-upload') as File;
        const rawText = formData.get('raw-text') as string;
        const websiteLink = formData.get('website-link') as string;


        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        if (!file && !rawText && !websiteLink) {
            toast.error('Please provide at least one data source (file, raw text, or website link)', {
                className: "text-sm"
            });
            console.error('No data provided');
            toast.error('No data provided', {
                className: "text-sm"
            })
            return;
        }

        try {
            setLoading(true);
            await fetch("/api/upload", {
                method: "POST",
                body: JSON.stringify({
                    formData: {
                        'file-upload': file,
                        'raw-text': rawText,
                        'website-link': websiteLink
                    },
                    currentUser
                })
            })
            setIsDialogOpen(false);
            toast.success('Data uploaded successfully', {
                className: "text-sm"
            })
        } catch {
            console.error('Error uploading data');
        } finally {
            setLoading(false);
        }
    }


    useEffect(() => {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log(!currentUser.name?.trim())
        if (!(currentUser.name?.trim().length > 1)) {
            setShowUsernameDialog(true);
            return;
        }
    }, [currentUser]);

    return (
        <div className="max-w-4xl mx-auto p-6 relative size-full h-screen">
            <div className="flex flex-col h-full w-full">
                <Conversation className="h-full prose max-w-full w-full">
                    <ConversationContent>
                        {messages.map((message) => (
                            <div key={message.id}>
                                {message.role === 'assistant' && (
                                    <Sources>
                                        {message.parts.map((part, i) => {
                                            switch (part.type) {
                                                case 'source-url':
                                                    return (
                                                        <>
                                                            <SourcesTrigger
                                                                count={
                                                                    message.parts.filter(
                                                                        (part) => part.type === 'source-url',
                                                                    ).length
                                                                }
                                                            />
                                                            <SourcesContent key={`${message.id}-${i}`}>
                                                                <Source
                                                                    key={`${message.id}-${i}`}
                                                                    href={part.url}
                                                                    title={part.url}
                                                                />
                                                            </SourcesContent>
                                                        </>
                                                    );
                                            }
                                        })}
                                    </Sources>
                                )}
                                <Message className='' from={message.role} key={message.id}>
                                    <MessageContent>
                                        {message.parts.map((part, i) => {
                                            switch (part.type) {
                                                case 'text':
                                                    return (
                                                        <Response key={`${message.id}-${i}`}>
                                                            {part.text}
                                                        </Response>
                                                    );
                                                case 'reasoning':
                                                    return (
                                                        <Reasoning
                                                            key={`${message.id}-${i}`}
                                                            className="w-full"
                                                            isStreaming={status === 'streaming'}
                                                        >
                                                            <ReasoningTrigger />
                                                            <ReasoningContent>{part.text}</ReasoningContent>
                                                        </Reasoning>
                                                    );
                                                default:
                                                    return null;
                                            }
                                        })}
                                    </MessageContent>
                                </Message>
                            </div>
                        ))}
                        {status === 'submitted' && <Loader />}
                    </ConversationContent>
                    <ConversationScrollButton />
                </Conversation>

                {showUsernameDialog && (
                    <Dialog open={showUsernameDialog} onOpenChange={handleShowUsernameDialog}>
                        <DialogContent className='max-w-2xl w-full'>
                            <DialogHeader>
                                <DialogTitle>Enter your name</DialogTitle>
                                <DialogContent>
                                    <form className='flex flex-col gap-4' onSubmit={handleNewUser}>
                                        <div className='flex flex-col gap-2'>
                                            <Label htmlFor="username" className='flex flex-col justify-start items-start'>
                                                Enter your name
                                                <p className='font-light py-1'>Please enter your full name. It will be used to personalize your experience.</p>
                                            </Label>
                                            <Input onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value, collectionName: e.target.value ? `${e.target.value}/${Date.now().toString(36)}-genie-collection` : null })} id="username" type='text' />
                                        </div>
                                        <div className='flex justify-end gap-2 mt-4'>
                                            <Button type='submit'>
                                                Submit
                                            </Button>
                                            <Button type='button' variant='outline' onClick={handleShowUsernameDialog}>Cancel</Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </DialogHeader>
                        </DialogContent>
                    </Dialog>
                )}

                <PromptInput onSubmit={handleSubmit} className="mt-4">
                    <div>
                        {currentUser.sources.files.map((file: any) => (
                            <div key={file.name}>{file.name}</div>
                        ))}
                    </div>
                    <PromptInputTextarea
                        onChange={(e) => setInput(e.target.value)}
                        value={input}
                    />
                    <PromptInputToolbar>
                        <PromptInputTools>
                            <PromptInputButton
                                variant={'ghost'}
                            >
                                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                    <DialogTrigger>
                                        <Plus size={16} />
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Are you absolutely sure?</DialogTitle>
                                            <DialogContent>
                                                <form className='flex flex-col gap-4' onSubmit={handleDataSourceSubmit}>
                                                    <div className='flex flex-col gap-2'>
                                                        <Label htmlFor="file-upload" className='font-semibold'>Upload file</Label>
                                                        <Input
                                                            id="file-upload"
                                                            type="file"
                                                            accept="application/pdf,.csv,.txt"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0] || null;
                                                                setUploadedFile(file);
                                                                if (file) {
                                                                    formData.set('file-upload', file);
                                                                    console.log('File uploaded:', file);
                                                                    "definet"
                                                                    setCurrentUser({
                                                                        ...currentUser,
                                                                        sources: {
                                                                            ...currentUser.sources,
                                                                            file: file
                                                                        }
                                                                    });
                                                                }
                                                            }}
                                                        />
                                                        {uploadedFile && <span className="text-sm mt-1">{uploadedFile.name}</span>}
                                                    </div>
                                                    <div className='flex flex-col gap-2'>
                                                        <Label htmlFor="raw-text" className='font-semibold'>Add raw text</Label>
                                                        <Textarea
                                                            value={uploadedRawText || ''}
                                                            rows={4}
                                                            onChange={(e) => {
                                                                formData.set('raw-text', e.target.value);
                                                                setCurrentUser({
                                                                    ...currentUser,
                                                                    sources: {
                                                                        ...currentUser.sources,
                                                                        rawTexts: e.target.value
                                                                    }
                                                                });
                                                            }}
                                                            id="raw-text" />
                                                    </div>
                                                    <div className='flex flex-col gap-2'>
                                                        <Label htmlFor="website-link" className='font-semibold'>Add a website link</Label>
                                                        <Input
                                                            value={uploadedWebsiteLink || ''}
                                                            onChange={(e) => {
                                                                formData.set('website-link', e.target.value);
                                                                setCurrentUser({
                                                                    ...currentUser,
                                                                    sources: {
                                                                        ...currentUser.sources,
                                                                        websiteLinks: e.target.value,
                                                                    }
                                                                });
                                                            }}
                                                            id="website-link" type='text' placeholder='https://example.com' />
                                                    </div>
                                                    <div className='flex justify-end gap-2 mt-4'>
                                                        <Button disabled={loading} type='submit'>
                                                            {loading ? <span className='flex items-center gap-2'>
                                                                <Loader2 className='animate-spin' />
                                                                Submitting...
                                                            </span>
                                                                : 'Submit'}
                                                        </Button>
                                                        <Button type='button' variant='outline' onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                                    </div>
                                                </form>
                                            </DialogContent>
                                        </DialogHeader>
                                    </DialogContent>
                                </Dialog>
                            </PromptInputButton>
                            <PromptInputModelSelect
                                onValueChange={(value) => {
                                    setModel(value);
                                }}
                                value={model}
                            >
                                <PromptInputModelSelectTrigger>
                                    <PromptInputModelSelectValue />
                                </PromptInputModelSelectTrigger>
                                <PromptInputModelSelectContent>
                                    {models.map((model) => (
                                        <PromptInputModelSelectItem key={model.value} value={model.value}>
                                            {model.name}
                                        </PromptInputModelSelectItem>
                                    ))}
                                </PromptInputModelSelectContent>
                            </PromptInputModelSelect>
                        </PromptInputTools>
                        <PromptInputSubmit disabled={!input} status={status} />
                    </PromptInputToolbar>
                </PromptInput>
            </div >
        </div >
    );
};

export default Chat;