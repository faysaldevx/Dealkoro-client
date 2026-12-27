"use client";

import { Bot, SendHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { conditionLabel, taka } from "@/lib/format";
import type { Condition } from "@/lib/types";

type Card = { _id: string; title: string; price: number; condition: Condition; location: string; image: string };
type Message = { role: "user" | "assistant"; content: string; listings?: Card[]; local?: boolean };

const GREETING: Message = {
  role: "assistant",
  local: true,
  content: "Hi! Tell me what you need, your budget and your area, and I will look through the live listings. বাংলাতেও লিখতে পারেন।",
};
const EXAMPLES = ["I need a used iPhone under 30,000 BDT in Dhaka", "What does refurbished mean?", "How do I start selling?"];

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy, open]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const ask = async (history: Message[]) => {
    setBusy(true);
    setError("");
    try {
      const recent = history.filter((m) => !m.local).slice(-11);
      const { data } = await api.post<{ reply: string; listings: Card[] }>(
        "/assistant/chat",
        { messages: recent.map(({ role, content }) => ({ role, content: content.slice(0, 1500) })) },
        { auth: false },
      );
      setMessages([...history, { role: "assistant", content: data.reply, listings: data.listings }]);
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  };

  const send = (content: string) => {
    if (!content.trim() || busy) return;
    const next: Message[] = [...messages, { role: "user", content: content.trim() }];
    setMessages(next);
    setText("");
    ask(next);
  };

  return (
    <div className="no-print">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Bechedaw Assistant"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
            className="fixed right-4 bottom-4 z-50 flex h-[min(38rem,calc(100dvh-2rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-card bg-white shadow-pop"
          >
            <header className="flex items-center gap-3 bg-leaf px-4 py-3 text-white">
              <Bot className="size-6" aria-hidden />
              <div className="flex-1">
                <h2 className="leading-tight font-semibold">Bechedaw Assistant</h2>
                <p className="text-sm text-white/80">Searches live listings for you</p>
              </div>
              <button type="button" aria-label="Close assistant" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg hover:bg-white/15">
                <X className="size-5" />
              </button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-paper p-4" aria-live="polite">
              {messages.map((message, index) => (
                <div key={index} className={cn("flex flex-col gap-2", message.role === "user" && "items-end")}>
                  <p className={cn("max-w-[88%] rounded-xl px-3.5 py-2.5 wrap-anywhere whitespace-pre-wrap", message.role === "user" ? "bg-leaf text-white" : "bg-white shadow-card")}>
                    {message.content}
                  </p>
                  {message.listings?.map((item) => (
                    <Link key={item._id} href={`/listings/${item._id}`} className="flex w-full max-w-[88%] items-center gap-3 rounded-xl border border-line bg-white p-2 hover:border-leaf">
                      <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-line">
                        <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{item.title}</span>
                        <span className="block font-display font-bold text-leaf">{taka(item.price)}</span>
                        <span className="block truncate text-sm text-muted">{conditionLabel(item.condition)}, {item.location}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
              {messages.length === 1 && (
                <div className="grid justify-items-start gap-2 pt-1">
                  {EXAMPLES.map((example) => (
                    <button key={example} type="button" onClick={() => send(example)} className="rounded-lg border border-leaf/40 bg-white px-3 py-1.5 text-left text-sm font-medium text-leaf-dark hover:bg-leaf-tint">
                      {example}
                    </button>
                  ))}
                </div>
              )}
              {busy && (
                <p role="status" className="flex w-fit items-center gap-1.5 rounded-xl bg-white px-4 py-3.5 shadow-card">
                  <span className="sr-only">Looking through the listings</span>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-2 animate-bounce rounded-full bg-leaf" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </p>
              )}
              {error && (
                <p role="alert" className="text-sm text-brick">
                  {error} <button type="button" className="font-semibold underline" onClick={() => ask(messages)}>Try again</button>
                </p>
              )}
              <div ref={endRef} />
            </div>

            <form className="flex gap-2 border-t border-line p-3" onSubmit={(event) => { event.preventDefault(); send(text); }}>
              <input
                ref={inputRef} value={text} onChange={(event) => setText(event.target.value)} maxLength={1000}
                aria-label="Message" placeholder="What are you looking for?"
                className="h-11 min-w-0 flex-1 rounded-lg border border-line px-3.5 focus:border-leaf focus:outline-none"
              />
              <button type="submit" aria-label="Send" disabled={!text.trim() || busy} className="grid size-11 place-items-center rounded-lg bg-leaf text-white hover:bg-leaf-dark disabled:opacity-50">
                <SendHorizontal className="size-5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      {!open && (
        <button
          type="button" onClick={() => setOpen(true)} aria-label="Open Bechedaw Assistant"
          className="fixed right-4 bottom-4 z-40 flex h-13 items-center gap-2 rounded-full bg-ink px-4 font-semibold text-white shadow-pop hover:bg-leaf sm:px-5"
        >
          <Bot className="size-6 text-marigold" aria-hidden /> <span className="max-sm:sr-only">Ask the assistant</span>
        </button>
      )}
    </div>
  );
}
