import {
  type ComponentProps,
  type ComponentType,
  createContext,
  type SyntheticEvent,
  use,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Mail,
  Minus,
  Phone,
  Plug,
  RotateCcw,
  Search,
  Square,
  SquarePen,
  TriangleAlert,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Chat, useChat, type UseChatHelpers } from '@ai-sdk/react';
import { DefaultChatTransport, type Tool, type UIMessage, type UIToolInvocation } from 'ai';
import { Markdown } from './markdown';
import { Presence } from '@radix-ui/react-presence';
import { useAskAiContext } from './ask-ai-provider';
import { BuddyAvatar } from './buddy-avatar';

export type ChatUIMessage = UIMessage<
  never,
  {
    client: {
      location: string;
    };
  }
>;

type DocsTool = Tool<{ query?: string; url?: string }>;
type DocsToolCall = UIToolInvocation<DocsTool> & { toolName: string };

const Context = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  chat: UseChatHelpers<ChatUIMessage>;
} | null>(null);

function askDocs(chat: UseChatHelpers<ChatUIMessage>, text: string) {
  void chat.sendMessage({
    role: 'user',
    parts: [
      { type: 'data-client', data: { location: location.href } },
      { type: 'text', text },
    ],
  });
}

function isBusy(status: UseChatHelpers<ChatUIMessage>['status']) {
  return status === 'submitted' || status === 'streaming';
}

/**
 * The face and name of the button that opened the panel, then new chat and
 * close. The character bobs only while it works on an answer.
 */
export function AISearchPanelHeader({ className, ...props }: ComponentProps<'div'>) {
  const { setOpen } = useAISearchContext();
  const { messages, status, setMessages, stop } = useChatContext();

  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center gap-0.5 border-b border-(--rule,var(--color-fd-border)) ps-3 pe-2',
        className,
      )}
      {...props}
    >
      <BuddyAvatar bob={isBusy(status)} className="me-2 [zoom:0.7]" />
      <p className="flex-1 text-sm font-semibold">Ask AI</p>
      {messages.length > 0 && (
        <Button
          variant="ghost"
          size="icon"
          title="New chat"
          aria-label="New chat"
          className="text-fd-muted-foreground"
          onClick={() => {
            if (isBusy(status)) void stop();
            setMessages([]);
          }}
        >
          <SquarePen />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        title="Close"
        aria-label="Close"
        className="text-fd-muted-foreground"
        onClick={() => setOpen(false)}
      >
        <X />
      </Button>
    </div>
  );
}

const StorageKeyInput = '__ai_search_input';

/**
 * The composer: a growing textarea with one round button in its corner, send
 * while idle and stop while the answer is written. Typing stays possible
 * during an answer; only sending waits for it.
 */
export function AISearchInput(props: ComponentProps<'form'>) {
  const chat = useChatContext();
  const [input, setInput] = useState(() => localStorage.getItem(StorageKeyInput) ?? '');
  const busy = isBusy(chat.status);
  const onStart = (e?: SyntheticEvent) => {
    e?.preventDefault();
    const message = input.trim();
    if (message.length === 0 || busy) return;

    askDocs(chat, message);
    setInput('');
    localStorage.removeItem(StorageKeyInput);
  };

  return (
    <form
      {...props}
      className={cn('p0-composer flex items-end gap-2 rounded-2xl p-1.5 ps-3.5', props.className)}
      onSubmit={onStart}
    >
      <Input
        value={input}
        placeholder={chat.messages.length > 0 ? 'Ask a follow-up' : 'Ask a question'}
        autoFocus={canAutoFocus()}
        className="max-h-40 py-1 text-[15px] leading-relaxed"
        onChange={(e) => {
          setInput(e.target.value);
          localStorage.setItem(StorageKeyInput, e.target.value);
        }}
        onKeyDown={(event) => {
          if (!event.shiftKey && event.key === 'Enter') {
            onStart(event);
          }
        }}
      />
      {/* Send is the primary button; while the answer is written, stop
          takes its place with an arc spinning round it, as in the dash. */}
      {busy ? (
        <div key="stop" className="relative grid size-8 shrink-0 place-items-center">
          <span
            aria-hidden
            className="absolute inset-0 animate-spin rounded-full border-2 border-fd-primary/15 border-t-fd-primary"
          />
          <Button
            variant="ctaOutline"
            size="icon"
            title="Stop"
            aria-label="Stop"
            className="relative size-7 rounded-full"
            onClick={() => void chat.stop()}
          >
            <Square className="size-3 fill-current" />
          </Button>
        </div>
      ) : (
        <Button
          key="send"
          type="submit"
          variant="cta"
          size="icon"
          title="Send"
          aria-label="Send"
          className="size-8 rounded-full"
          disabled={input.trim().length === 0}
        >
          <ArrowUp />
        </Button>
      )}
    </form>
  );
}

/**
 * Focusing the input on a touch device raises the software keyboard, which
 * covers half the panel (and the starter questions) before the visitor has
 * decided to type. Only take focus where there is a physical keyboard.
 */
function canAutoFocus() {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
}

function List({
  pinKey,
  ...props
}: Omit<ComponentProps<'div'>, 'dir'> & {
  /** Changes when the reader sends a message: the list jumps back to the
   *  bottom and follows again, wherever they had scrolled to. */
  pinKey?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Follow the answer as it grows, but only while the reader is at the
  // bottom: scrolling up to reread something must not be undone by the next
  // streamed word.
  const following = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    function callback() {
      if (!container || !following.current) return;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'instant',
      });
    }
    // Only the reader scrolling up stops the follow; reaching the bottom
    // again resumes it. Growth never stops it, although the browser's scroll
    // anchoring fires scroll events with a gap below while content streams in.
    let lastTop = container.scrollTop;
    function onScroll() {
      if (!container) return;
      const atBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 48;
      if (atBottom) following.current = true;
      else if (container.scrollTop < lastTop - 2) following.current = false;
      lastTop = container.scrollTop;
    }
    container.addEventListener('scroll', onScroll, { passive: true });

    // Observe a wrapper that lives as long as the list: its first child
    // changes when the empty state gives way to the conversation.
    const observer = new ResizeObserver(callback);
    callback();
    if (contentRef.current) observer.observe(contentRef.current);

    return () => {
      observer.disconnect();
      container.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    following.current = true;
    containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'instant' });
  }, [pinKey]);

  return (
    <div
      ref={containerRef}
      {...props}
      className={cn('fd-scroll-container overflow-y-auto min-w-0 flex flex-col', props.className)}
    >
      <div ref={contentRef} className="flex flex-1 flex-col">
        {props.children}
      </div>
    </div>
  );
}

function Input(props: ComponentProps<'textarea'>) {
  const shared = cn('col-start-1 row-start-1', props.className);

  return (
    <div className="grid min-w-0 flex-1">
      <textarea
        id="nd-ai-input"
        rows={1}
        {...props}
        className={cn(
          'resize-none bg-transparent placeholder:text-fd-muted-foreground focus-visible:outline-none',
          shared,
        )}
      />
      <div className={cn(shared, 'invisible whitespace-pre-wrap break-words')}>
        {`${props.value?.toString() ?? ''}\n`}
      </div>
    </div>
  );
}

/**
 * When each answer's search work started and ended, by message id. Kept
 * outside React so the clock survives the panel closing mid-answer. A
 * restored conversation has no entry and falls back to a step count.
 */
const workClock = new Map<string, { startedAt: number; endedAt?: number }>();

function useWorkDuration(key: string, running: boolean) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (running) {
      if (!workClock.has(key)) {
        // The answer's line takes over the clock of the line that stood in
        // for it before the first stream event, so the wait counts too.
        const waited = key === 'pending' ? undefined : workClock.get('pending');
        workClock.delete('pending');
        workClock.set(key, { startedAt: waited?.startedAt ?? Date.now() });
      }
      const id = window.setInterval(() => setTick((n) => n + 1), 1000);
      return () => window.clearInterval(id);
    }
    const entry = workClock.get(key);
    if (entry && entry.endedAt === undefined) {
      entry.endedAt = Date.now();
      setTick((n) => n + 1);
    }
  }, [key, running]);
  const entry = workClock.get(key);
  return entry ? (entry.endedAt ?? Date.now()) - entry.startedAt : undefined;
}

function seconds(ms: number) {
  return `${Math.max(1, Math.round(ms / 1000))}s`;
}

/** A docs path as a reader would name the page: `/docs/billing` → `billing`. */
function pageName(url = '') {
  return url.replace(/^https?:\/\/[^/]+/, '').replace(/^\/docs\/?/, '').split('#')[0] || 'docs home';
}

type StepRow = {
  id: string;
  icon: ComponentType<{ className?: string }>;
  live: string;
  done: string;
  detail?: string;
  href?: string;
  status: 'active' | 'done' | 'failed';
};

function stepRow(call: DocsToolCall, running: boolean): StepRow {
  const failed = call.state === 'output-error' || call.state === 'output-denied';
  const finished = call.state === 'output-available';
  const status = failed ? 'failed' : finished ? 'done' : running ? 'active' : 'failed';

  if (call.toolName === 'read_page') {
    const path = call.input?.url?.replace(/^https?:\/\/[^/]+/, '').split('#')[0];
    return {
      id: call.toolCallId,
      icon: BookOpen,
      live: 'Reading',
      done: status === 'failed' ? 'Could not read' : 'Read',
      detail: pageName(path),
      href: status === 'done' ? path : undefined,
      status,
    };
  }
  return {
    id: call.toolCallId,
    icon: Search,
    live: 'Searching for',
    done: status === 'failed' ? 'Search failed for' : 'Searched for',
    detail: call.input?.query ? `“${call.input.query}”` : undefined,
    status,
  };
}

/**
 * An answer's search work as one quiet line above it, the pattern of the
 * dashboard agent. While the model searches, the steps stack up under a
 * shimmering line; once it starts writing they fold to "Worked for 4s". A
 * click opens or folds them at any time, and that choice sticks. Pages it
 * read are links, so the trace doubles as the answer's sources.
 */
function Steps({
  id,
  calls,
  running,
}: {
  id: string;
  calls: DocsToolCall[];
  running: boolean;
}) {
  const [userOpen, setUserOpen] = useState<boolean | undefined>(undefined);
  const open = userOpen ?? running;
  const duration = useWorkDuration(id, running);
  const rows = calls.map((call) => stepRow(call, running));
  const latest = rows.at(-1);

  const headline = running
    ? latest
      ? latest.status === 'active'
        ? `${latest.live} ${latest.detail ?? ''}`
        : 'Thinking'
      : 'Searching the docs'
    : duration !== undefined
      ? `Worked for ${seconds(duration)}`
      : `Worked · ${rows.length} step${rows.length === 1 ? '' : 's'}`;

  return (
    <div className="text-[13px]">
      <button
        type="button"
        aria-expanded={open}
        disabled={rows.length === 0}
        onClick={() => setUserOpen(!open)}
        className="flex max-w-full items-center gap-1 text-fd-muted-foreground transition-colors hover:text-fd-foreground disabled:pointer-events-none"
      >
        <span className={cn('truncate', running && 'text-shimmer')}>{headline}</span>
        {rows.length > 0 && (
          <ChevronRight
            className={cn('size-3.5 shrink-0 opacity-60 transition-transform', open && 'rotate-90')}
          />
        )}
      </button>
      {open && rows.length > 0 && (
        <ol className="mt-1.5 flex flex-col gap-1 border-s border-(--rule,var(--color-fd-border)) ps-3">
          {rows.map((row) => {
            const Icon = row.status === 'failed' ? Minus : row.icon;
            const label = row.status === 'active' ? row.live : row.done;
            return (
              <li
                key={row.id}
                className="flex min-w-0 animate-fd-fade-in items-center gap-2 text-fd-muted-foreground"
              >
                <Icon
                  className={cn(
                    'size-3.5 shrink-0',
                    row.href ? 'text-fd-primary' : 'opacity-70',
                  )}
                />
                <span className="min-w-0 truncate">
                  <span className={cn(row.status === 'active' && 'text-shimmer')}>{label}</span>{' '}
                  {row.href ? (
                    <a
                      href={row.href}
                      className="font-medium text-fd-foreground underline decoration-fd-primary decoration-[1.5px] underline-offset-[3.5px] transition-opacity hover:opacity-80"
                    >
                      {row.detail}
                    </a>
                  ) : (
                    <span className="opacity-80">{row.detail}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function UserMessage({ message }: { message: ChatUIMessage }) {
  const text = message.parts
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('');

  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-fd-muted px-3.5 py-2.5 text-sm leading-relaxed">
        {text}
      </p>
    </div>
  );
}

function AssistantMessage({
  message,
  running,
  last,
}: {
  message: ChatUIMessage;
  running: boolean;
  last: boolean;
}) {
  const texts: string[] = [];
  const calls: DocsToolCall[] = [];
  // Text the model writes before a search ("I'll look that up") is not the
  // answer yet: the work is only done once text follows the last search.
  let answering = false;

  for (const part of message.parts ?? []) {
    if (part.type === 'text') {
      if (part.text.trim()) texts.push(part.text.trim());
      answering = part.text.trim().length > 0 || answering;
      continue;
    }
    if (part.type.startsWith('tool-')) {
      const p = part as UIToolInvocation<DocsTool>;
      if (!p.toolCallId) continue;
      calls.push({ ...p, toolName: part.type.slice('tool-'.length) });
      answering = false;
    }
  }

  // Separate text parts are separate paragraphs, not one run-on line.
  const markdown = texts.join('\n\n');
  const writing = markdown.length > 0;

  return (
    <div className="group/answer flex flex-col gap-2.5">
      {(calls.length > 0 || running) && (
        <Steps id={message.id} calls={calls} running={running && !answering} />
      )}
      {writing && (
        <div className="ask-ai-prose prose">
          <Markdown text={markdown} />
        </div>
      )}
      {writing && !(last && running) && <AnswerActions text={markdown} last={last} />}
    </div>
  );
}

/**
 * Copy and ask again under an answer, where the eye already is. The latest
 * answer always shows them; an older one shows copy on hover, and on touch
 * screens, which have no hover.
 */
function AnswerActions({ text, last }: { text: string; last: boolean }) {
  const { regenerate } = useChatContext();
  const [copied, setCopied] = useState(false);

  return (
    <div
      className={cn(
        '-ms-1.5 -mt-1 flex items-center gap-0.5',
        !last &&
          'opacity-0 transition-opacity group-hover/answer:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100',
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        title="Copy answer"
        aria-label="Copy answer"
        className="size-8 text-fd-muted-foreground"
        onClick={() => {
          void navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </Button>
      {last && (
        <Button
          variant="ghost"
          size="icon"
          title="Ask again"
          aria-label="Ask again"
          className="size-8 text-fd-muted-foreground"
          onClick={() => void regenerate()}
        >
          <RotateCcw className="size-3.5" />
        </Button>
      )}
    </div>
  );
}

function ErrorNote({ message }: { message: string }) {
  const { regenerate } = useChatContext();

  return (
    <Alert variant="destructive">
      <TriangleAlert />
      <AlertDescription className="flex flex-col items-start gap-2.5">
        {message || 'That didn’t work.'}
        <Button variant="ctaOutline" size="sm" onClick={() => void regenerate()}>
          <RotateCcw className="size-3.5" />
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}

// One Chat for the lifetime of the page session: this module is loaded once
// and stays cached across client navigations, so the conversation survives
// moving between the marketing pages and the docs.
const chatInstance = new Chat<ChatUIMessage>({
  id: 'ask-ai',
  transport: new DefaultChatTransport({ api: '/api/chat' }),
});

/**
 * The chat panel with its chat state. Loaded lazily by AskAiButton; the open
 * state comes from AskAiProvider in the root layout.
 */
export function AISearchPanelRoot(props: ComponentProps<typeof AISearchPanel>) {
  const { open, setOpen } = useAskAiContext();
  const chat = useChat<ChatUIMessage>({ chat: chatInstance });

  return (
    <Context value={{ open, setOpen, chat }}>
      <AISearchPanel {...props} />
    </Context>
  );
}

/**
 * Mirror the visual viewport into `--vv-top` / `--vv-height` while the panel is
 * open.
 *
 * A `position: fixed` box is laid out against the *layout* viewport, and iOS
 * Safari does not shrink the layout viewport when the software keyboard opens —
 * only the visual viewport moves. So a panel pinned to `inset-y-4` keeps its
 * full height, the keyboard is drawn over the bottom of it, and the input the
 * keyboard was opened for is the exact thing it covers.
 *
 * `interactive-widget=resizes-content` (see app/layout.tsx) fixes this properly
 * on Chrome for Android by shrinking the layout viewport. Safari ignores it, so
 * below `lg` the panel sizes itself off these two properties instead. Reading
 * `offsetTop` as well as `height` matters: iOS scrolls the visual viewport up
 * to reveal a focused field, and without it the panel would stay behind.
 */
function useVisualViewportBounds(active: boolean) {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!active || !vv) return;

    const root = document.documentElement;
    const apply = () => {
      root.style.setProperty('--vv-top', `${vv.offsetTop}px`);
      root.style.setProperty('--vv-height', `${vv.height}px`);
    };
    apply();

    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
    return () => {
      vv.removeEventListener('resize', apply);
      vv.removeEventListener('scroll', apply);
      // Cleared rather than left behind, so the fallbacks in the class list
      // take over again once the panel closes.
      root.style.removeProperty('--vv-top');
      root.style.removeProperty('--vv-height');
    };
  }, [active]);
}

export function AISearchPanel({
  variant = 'docked',
}: {
  /**
   * `docked` slots the panel into the fumadocs docs grid's `toc` column.
   * `overlay` renders a fixed right-side drawer — use it on pages that are not
   * a fumadocs docs/notebook grid layout (e.g. the marketing site).
   */
  variant?: 'docked' | 'overlay';
}) {
  const { open, setOpen } = useAISearchContext();
  useHotKey();
  useVisualViewportBounds(open);

  return (
    <>
      <style>
        {`
        @keyframes ask-ai-open {
          from {
            translate: 100% 0;
          }
          to {
            translate: 0 0;
          }
        }
        @keyframes ask-ai-close {
          from {
            width: var(--ai-chat-width);
          }
          to {
            width: 0px;
          }
        }`}
      </style>
      <Presence present={open}>
        <div
          className={cn(
            'fixed inset-0 backdrop-blur-xs bg-fd-overlay',
            // Overlay drawer must sit above the marketing header (sticky z-50).
            variant === 'docked' ? 'z-30 lg:hidden' : 'z-[55]',
            open ? 'animate-fd-fade-in' : 'animate-fd-fade-out',
          )}
          onClick={() => setOpen(false)}
        />
      </Presence>
      <Presence present={open}>
        <div
          id="ask-ai-panel"
          className={cn(
            'overflow-hidden bg-fd-card text-fd-card-foreground [--ai-chat-width:400px] 2xl:[--ai-chat-width:460px]',
            // Below `lg` the panel is laid out against the visual viewport
            // rather than pinned with `inset-y-4`, so the keyboard cannot cover
            // the input (see useVisualViewportBounds). The fallbacks are the
            // old behaviour, for engines without `visualViewport`. The bottom
            // also clears the home indicator.
            'max-lg:fixed max-lg:inset-x-2 max-lg:border max-lg:rounded-2xl max-lg:shadow-xl',
            // Underscores rather than a bare `-`: CSS `calc()` needs whitespace
            // around its operators, and spelling that out here does not depend
            // on Tailwind choosing to insert it.
            'max-lg:top-[calc(var(--vv-top,0px)_+_1rem)]',
            'max-lg:h-[calc(var(--vv-height,100dvh)_-_2rem_-_env(safe-area-inset-bottom,0px))]',
            variant === 'docked'
              ? 'z-30 lg:sticky lg:top-0 lg:h-dvh lg:border-s lg:ms-auto lg:in-[#nd-docs-layout]:[grid-area:toc] lg:in-[#nd-notebook-layout]:row-span-full lg:in-[#nd-notebook-layout]:col-start-5'
              : 'z-[60] lg:fixed lg:inset-y-0 lg:right-0 lg:h-dvh lg:w-(--ai-chat-width) lg:border-l lg:shadow-xl',
            open
              ? 'animate-fd-dialog-in lg:animate-[ask-ai-open_200ms]'
              : 'animate-fd-dialog-out lg:animate-[ask-ai-close_200ms]',
          )}
        >
          <div className="flex flex-col size-full lg:w-(--ai-chat-width)">
            <AISearchPanelHeader />
            <AISearchPanelList className="flex-1" />
            <AISearchInput className="mx-3 mb-3" />
          </div>
        </div>
      </Presence>
    </>
  );
}

export function AISearchPanelList({ className, style, ...props }: ComponentProps<'div'>) {
  const chat = useChatContext();
  const messages = chat.messages.filter((msg) => msg.role !== 'system');
  const busy = isBusy(chat.status);
  const waiting = busy && messages.at(-1)?.role === 'user';

  return (
    <List
      pinKey={messages.filter((m) => m.role === 'user').length}
      className={cn('overscroll-contain', className)}
      style={{
        maskImage:
          'linear-gradient(to bottom, transparent, white 1rem, white calc(100% - 1rem), transparent 100%)',
        ...style,
      }}
      {...props}
    >
      {messages.length === 0 ? (
        <Starters />
      ) : (
        <div className="flex flex-col gap-8 px-4 pt-5 pb-6">
          {messages.map((item, i) =>
            item.role === 'user' ? (
              <UserMessage key={item.id} message={item} />
            ) : (
              <AssistantMessage
                key={item.id}
                message={item}
                running={busy && i === messages.length - 1}
                last={i === messages.length - 1}
              />
            ),
          )}
          {/* The first stream event can take a while (the model searches
              before it writes), so the reply's line shows straight away. */}
          {waiting && <Steps id="pending" calls={[]} running />}
          {chat.error && <ErrorNote message={chat.error.message} />}
        </div>
      )}
    </List>
  );
}

// Plain questions a first-time visitor would ask: no pipe0 terms ("pipe",
// "waterfall"), which they cannot know yet.
const starterQuestions = [
  { icon: Mail, question: 'What does it cost to find an email address?' },
  { icon: Phone, question: 'What does it cost to find a phone number?' },
  { icon: Users, question: 'Find people who work at a company' },
  { icon: Plug, question: 'Connect pipe0 to my AI agent' },
];

/** Empty state, next to the composer: what the answers rest on, then a few
 *  questions that send themselves, as the site's secondary buttons. */
function Starters() {
  const chat = useChatContext();

  return (
    <div className="mt-auto flex flex-col gap-3 px-4 pb-4">
      <p className="text-[13px] leading-snug text-fd-muted-foreground">
        Answers come from the pipe0 docs and link the pages they use, so you can check them.
      </p>
      <div className="flex flex-wrap gap-2">
        {starterQuestions.map(({ icon: Icon, question }) => (
          <Button
            key={question}
            variant="ctaOutline"
            size="sm"
            onClick={() => askDocs(chat, question)}
          >
            <Icon className="text-fd-muted-foreground" />
            {question}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function useHotKey() {
  const { open, setOpen } = useAISearchContext();

  const onKeyPress = useEffectEvent((e: KeyboardEvent) => {
    // ⌘/ to open lives in AskAiProvider, which is loaded before this panel.
    if (e.key === 'Escape' && open) {
      setOpen(false);
      e.preventDefault();
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyPress);
    return () => window.removeEventListener('keydown', onKeyPress);
  }, []);
}

export function useAISearchContext() {
  return use(Context)!;
}

function useChatContext() {
  return use(Context)!.chat;
}
