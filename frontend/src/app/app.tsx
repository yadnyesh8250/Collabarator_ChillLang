import "./app.css";
import { Editor, type OnMount } from "@monaco-editor/react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";
import { MonacoBinding } from "y-monaco";

type MonacoEditorInstance = Parameters<OnMount>[0];

function getUsernameFromUrl(): string {
    const params = new URLSearchParams(window.location.search);
    return params.get("username")?.trim() ?? "";
}

function App() {
    const [username, setUsername] = useState<string>(() => getUsernameFromUrl());
    const [inputName, setInputName] = useState("");
    const editorRef = useRef<MonacoEditorInstance | null>(null);
    const [editor, setEditor] = useState<MonacoEditorInstance | null>(null);
    const ydoc = useMemo(() => new Y.Doc(), []);

    const handleMount: OnMount = (mountedEditor) => {
        editorRef.current = mountedEditor;
        setEditor(mountedEditor);
    };

    const handleJoin = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmed = inputName.trim();
        if (!trimmed) return;

        const url = new URL(window.location.href);
        url.searchParams.set("username", trimmed);
        window.history.pushState({}, "", url);

        setUsername(trimmed);
    };

    useEffect(() => {
        const handlePopState = () => setUsername(getUsernameFromUrl());
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    useEffect(() => {
        if (!editor || !username) return;

        const model = editor.getModel();
        if (!model) return;

        const provider = new SocketIOProvider(
            "http://localhost:4000",
            "default-room",
            ydoc,
            {},
        );
        provider.awareness.setLocalStateField("user", { name: username });

        const ytext = ydoc.getText("monaco");
        const binding = new MonacoBinding(
            ytext,
            model,
            new Set([editor]),
            provider.awareness,
        );

        return () => {
            binding.destroy();
            provider.destroy();
        };
    }, [editor, ydoc, username]);

    if (!username) {
        return (
            <main className="flex h-screen w-full items-center justify-center bg-[#0b0f19] p-3 text-slate-100">
                <form
                    onSubmit={handleJoin}
                    className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-slate-800/80 bg-[#111827] p-6 shadow-xl"
                >
                    <h1 className="text-sm font-semibold tracking-wider text-indigo-400 uppercase">
                        Join Collaborative Editor
                    </h1>
                    <input
                        type="text"
                        placeholder="Enter username"
                        value={inputName}
                        onChange={(e) => setInputName(e.target.value)}
                        className="rounded-lg border border-slate-700 bg-[#0d1424] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500"
                    />
                    <button
                        type="submit"
                        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
                    >
                        Join
                    </button>
                </form>
            </main>
        );
    }

    return (
        <main className="flex h-screen w-full gap-3 bg-[#0b0f19] p-3 text-slate-100">
            <aside className="flex w-72 shrink-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#111827] shadow-xl">
                <div className="border-b border-slate-800/80 px-5 py-3.5 text-xs font-semibold tracking-wider text-indigo-400 uppercase">
                    Users Sidebar
                </div>
                <div className="flex-1 p-5 text-sm text-slate-400">
                    Connected users will appear here
                </div>
            </aside>

            <section className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#0f172a] shadow-xl">
                <div className="border-b border-slate-800/80 px-5 py-3.5 text-xs font-semibold tracking-wider text-sky-400 uppercase">
                    Code Editor
                </div>
                <div className="flex-1 bg-[#0d1424]">
                    <Editor
                        height="100%"
                        width="100%"
                        theme="vs-dark"
                        defaultLanguage="javascript"
                        defaultValue=""
                        onMount={handleMount}
                    />
                </div>
            </section>
        </main>
    );
}

export default App;


