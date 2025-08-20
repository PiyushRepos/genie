export default function ChatLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>
                {/* <header>
                    <nav className="container">
                        <div className="text-lg font-bold">Genie</div>
                    </nav>
                </header> */}
                <main>
                    {children}
                </main>
            </body>
        </html >
    );
}
