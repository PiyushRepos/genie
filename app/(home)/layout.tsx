import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function HomeLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
            >
                <header>
                    <nav className="container px-4 mx-auto flex items-center justify-between p-4">
                        <div className="text-lg font-bold">Genie</div>
                        <Link href="/chat">
                            <Button>Start chatting</Button>
                        </Link>
                    </nav>
                </header>
                <main>
                    {children}
                </main>
            </body>
        </html >
    );
}
