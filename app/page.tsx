"use client";

import { useEffect, useRef, useState } from "react";
import { morningGlow } from "./morning-content";

type Task = { id: string; title: string; note: string; tag: string; done: boolean };
type Product = { id: string; name: string; step: string; status: string; notes: string };
type PinterestDay = { day: number; pins: number; done: boolean };
type PinterestLesson = {
  id: string;
  number: string;
  title: string;
  label: string;
  intro: string;
  steps: string[];
  exampleTitle: string;
  example: string;
};

const VAPID_PUBLIC_KEY = "BJepzFEtDjOVeAASf4hxJzqZBfV-lyTknvj7L7SWYXRbieAzY2gOVMpAMzOBtVSWA14TWd3Dj96wtdGJ-dW8BhU";

function urlBase64ToUint8Array(value: string) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

const starterTasks: Task[] = [
  { id: "morning", title: "Morning prayer + affirmation", note: "Start grounded before you touch the content.", tag: "MORNING GLOW", done: false },
  { id: "prompt", title: "Post ChatGPT prompt", note: "TikTok first, then reuse it everywhere.", tag: "CONTENT", done: false },
  { id: "word", title: "Post Word of the Day", note: "Turn it into a Short, Reel, Snap, and Pinterest post.", tag: "CONTENT", done: false },
  { id: "workshop", title: "Promote Saturday's workshop", note: "One clear benefit + one clear call to action.", tag: "SALES", done: false },
  { id: "engage", title: "15-minute community check-in", note: "Reply to comments. Don't disappear into scrolling.", tag: "COMMUNITY", done: false },
];

const week = [
  { day: "MON", focus: "Pinterest Batch", time: "2 hours", items: ["Plan 30-day topics", "Create & schedule pins", "Stop when the block ends"] },
  { day: "TUE", focus: "Product Creation", time: "2.5 hours", items: ["Build OnlyPlus product", "Create $2 PNG set", "Export + name files"] },
  { day: "WED", focus: "Content Batch", time: "2 hours", items: ["Record prompt videos", "Record Word of the Day", "Create workshop promo"] },
  { day: "THU", focus: "Product Upgrade", time: "2 hours", items: ["Improve one existing offer", "Make mockups", "Update product copy"] },
  { day: "FRI", focus: "Schedule & Sell", time: "90 minutes", items: ["Schedule platform posts", "Send workshop reminder", "Review sales links"] },
  { day: "SAT", focus: "Workshop Day", time: "Priority only", items: ["Final reminder post", "Teach the workshop", "Save questions for content"] },
  { day: "SUN", focus: "Reset, Don't Grind", time: "45 minutes", items: ["Check what got finished", "Choose next week's product", "Rest without guilt"] },
];

const starterProducts: Product[] = [
  { id: "onlyplus", name: "OnlyPlus", step: "Define the offer", status: "BUILD NEXT", notes: "" },
  { id: "two-dollar-png", name: "$2 PNG Collection", step: "Choose one tight theme", status: "IN QUEUE", notes: "" },
  { id: "product-upgrade", name: "Existing Product Upgrade", step: "Pick your strongest seller", status: "IN QUEUE", notes: "" },
];

const productStatuses = ["BUILD NEXT", "IN QUEUE", "WORKING ON", "FINISHED"];
const starterPinterestDays: PinterestDay[] = Array.from({ length: 30 }, (_, index) => ({
  day: index + 1,
  pins: 0,
  done: false,
}));

const pinterestLessons: PinterestLesson[] = [
  {
    id: "foundation",
    number: "01",
    title: "Build the right foundation",
    label: "START HERE",
    intro: "Set Pinterest up like a searchable storefront—not another social page you have to babysit.",
    steps: [
      "Use a business account so you can access analytics and Pinterest Trends.",
      "Write a clear profile name and bio that say who you help and what you create.",
      "Claim your website so Pinterest can connect your content back to your brand.",
      "Choose three to five core topics you want your account to become known for.",
    ],
    exampleTitle: "Simple profile formula",
    example: "[Brand name] | [main topic]\nHelping [audience] with [specific result] through [content or products].",
  },
  {
    id: "boards",
    number: "02",
    title: "Create searchable boards",
    label: "BOARD SEO",
    intro: "Your boards tell Pinterest what your content is about. Clear beats cute every damn time.",
    steps: [
      "Create one focused board for each core topic instead of one giant everything-board.",
      "Name boards with phrases people actually search, such as “Affirmations for Women Over 40.”",
      "Write a natural two-to-three sentence description using related phrases without stuffing keywords.",
      "Save only closely related Pins to each board so the topic stays clear.",
    ],
    exampleTitle: "SEO-friendly board",
    example: "BOARD: Affirmations for Women Over 40\nDESCRIPTION: Daily confidence affirmations, healing words, and motivational quotes created for women over 40 rebuilding their confidence and joy.",
  },
  {
    id: "design",
    number: "03",
    title: "Design Pins people can read",
    label: "PIN CREATION",
    intro: "A beautiful Pin still has a job: stop the scroll, communicate one promise, and earn the click.",
    steps: [
      "Use a vertical 2:3 layout; 1000 × 1500 pixels is an easy working size.",
      "Lead with one clear headline that can be read quickly on a phone.",
      "Use a strong image, clean contrast, and enough breathing room around the text.",
      "Keep your logo or website subtle and consistent so the Pin still feels branded.",
      "For video, get to the point quickly and keep the movement easy to follow.",
    ],
    exampleTitle: "Strong Pin headline",
    example: "WEAK: My New Product\nSTRONG: 25 Confidence Affirmations for Women Starting Over",
  },
  {
    id: "search",
    number: "04",
    title: "Make every Pin searchable",
    label: "PINTEREST SEARCH",
    intro: "Pinterest is a visual search engine. Use plain language that matches what your person would type.",
    steps: [
      "Start with one primary search phrase and two or three closely related phrases.",
      "Place the primary phrase naturally in the Pin title and early in the description.",
      "Write for a real person: explain what the Pin offers, who it helps, and what they should do next.",
      "Add accurate alt text describing what is visible for people using screen readers.",
      "Send the Pin to the most relevant board and link it to the matching page—not a random homepage.",
    ],
    exampleTitle: "Search-friendly Pin copy",
    example: "TITLE: Confidence Affirmations for Women Over 40\nDESCRIPTION: Save these confidence affirmations for women over 40 when you need a reminder that starting over can still be powerful. Tap to get the full affirmation set.",
  },
  {
    id: "publish",
    number: "05",
    title: "Publish with a real system",
    label: "CONSISTENCY",
    intro: "You do not need to live on Pinterest. You need a repeatable publishing rhythm with fresh, useful Pins.",
    steps: [
      "Create original Pins regularly instead of uploading the same design again and again.",
      "Make several fresh designs or angles that lead to the same useful page or product.",
      "Batch titles, descriptions, designs, and links before scheduling.",
      "Use the 30-day calendar below to record what you actually published.",
      "Check every destination link before posting so people land where the Pin promised.",
    ],
    exampleTitle: "One idea, three Pin angles",
    example: "1. “10 Morning Affirmations for Confidence”\n2. “Start Your Day Feeling More Powerful”\n3. “Save This Confidence Reset for Tomorrow Morning”",
  },
  {
    id: "improve",
    number: "06",
    title: "Review what is working",
    label: "IMPROVE",
    intro: "Do not judge a Pin by likes alone. Look for the actions that match your actual goal.",
    steps: [
      "Review impressions to see whether Pinterest is distributing the Pin.",
      "Review saves to spot ideas people want to return to later.",
      "Review outbound clicks when your goal is website traffic or sales.",
      "Use Pinterest Trends to compare topic interest and find related searches.",
      "Create more Pins around proven topics, but refresh the design, promise, or angle.",
    ],
    exampleTitle: "Your weekly review",
    example: "KEEP: Topics earning saves or outbound clicks\nTEST: New headlines and creative angles\nSTOP: Repeating Pins with no clear promise or relevant destination",
  },
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(starterTasks);
  const [loaded, setLoaded] = useState(false);
  const [activeDay, setActiveDay] = useState(0);
  const [newTask, setNewTask] = useState("");
  const [pinterestDays, setPinterestDays] = useState<PinterestDay[]>(starterPinterestDays);
  const [activePinterestLesson, setActivePinterestLesson] = useState("foundation");
  const [completedPinterestLessons, setCompletedPinterestLessons] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>(starterProducts);
  const [dateLabel, setDateLabel] = useState("Today's Plan");
  const [speaking, setSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [morningIndex, setMorningIndex] = useState(0);
  const [storageDate, setStorageDate] = useState("");
  const [remindersOn, setRemindersOn] = useState(false);
  const [reminderMessage, setReminderMessage] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const todayKey = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "America/Indiana/Indianapolis" }).format(new Date());
    setStorageDate(todayKey);
    setRemindersOn(Notification.permission === "granted" && localStorage.getItem("glam-reminders") === "on");
    const saved = localStorage.getItem("glam-command-center");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (Array.isArray(data.tasks)) {
          let savedTasks = data.tasks as Task[];
          savedTasks = savedTasks.some((task) => task.id === "morning") ? savedTasks : [starterTasks[0], ...savedTasks];
          if (data.date !== todayKey) savedTasks = savedTasks.map((task) => ({ ...task, done: false }));
          setTasks(savedTasks);
        }
        if (Array.isArray(data.pinterestDays) && data.pinterestDays.length === 30) {
          setPinterestDays(data.pinterestDays.map((day: Partial<PinterestDay>, index: number) => ({
            day: index + 1,
            pins: Math.max(0, Number(day.pins) || 0),
            done: Boolean(day.done),
          })));
        } else if (typeof data.pins === "number" && data.pins > 0) {
          setPinterestDays(starterPinterestDays.map((day, index) => index === 0 ? { ...day, pins: data.pins } : day));
        }
        if (Array.isArray(data.completedPinterestLessons)) {
          setCompletedPinterestLessons(data.completedPinterestLessons.filter((id: unknown) => typeof id === "string"));
        }
        if (Array.isArray(data.products)) {
          setProducts(data.products.map((product: Partial<Product>, index: number) => ({
            id: product.id || `saved-product-${index}`,
            name: product.name || "",
            step: product.step || "",
            status: product.status === "QUEUE"
              ? "IN QUEUE"
              : product.status === "IN PROGRESS"
                ? "WORKING ON"
                : product.status === "READY TO LIST"
                  ? "FINISHED"
                  : product.status || "IN QUEUE",
            notes: product.notes || "",
          })));
        }
      } catch {}
    }
    const localDay = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "America/Indiana/Indianapolis" }).format(new Date());
    const dayIndex = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(localDay);
    setActiveDay(dayIndex < 0 ? 0 : dayIndex);
    const localDate = Number(new Intl.DateTimeFormat("en-US", { day: "numeric", timeZone: "America/Indiana/Indianapolis" }).format(new Date()));
    setMorningIndex((localDate - 1) % morningGlow.length);
    setDateLabel(new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/Indiana/Indianapolis" }).format(new Date()));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("glam-command-center", JSON.stringify({ tasks, pinterestDays, completedPinterestLessons, products, date: storageDate }));
  }, [tasks, pinterestDays, completedPinterestLessons, products, storageDate, loaded]);

  const completed = tasks.filter((t) => t.done).length;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const remaining = tasks.filter((t) => !t.done).length;
  function toggle(id: string) {
    setTasks(tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  function removeTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: crypto.randomUUID(), title: newTask.trim(), note: "Your custom priority.", tag: "CUSTOM", done: false }]);
    setNewTask("");
  }

  function resetToday() {
    setTasks(starterTasks);
  }

  function updateProduct(id: string, field: keyof Omit<Product, "id">, value: string) {
    setProducts((current) => current.map((product) => product.id === id ? { ...product, [field]: value } : product));
  }

  function addProduct() {
    setProducts((current) => [...current, {
      id: crypto.randomUUID(),
      name: "New Product Idea",
      step: "",
      status: "IN QUEUE",
      notes: "",
    }]);
  }

  function removeProduct(id: string) {
    setProducts((current) => current.filter((product) => product.id !== id));
  }

  function productProgress(status: string) {
    return status === "FINISHED" ? "100%" : status === "WORKING ON" ? "65%" : status === "BUILD NEXT" ? "28%" : "0%";
  }

  function changePinterestPins(dayNumber: number, amount: number) {
    setPinterestDays((current) => current.map((day) => day.day === dayNumber
      ? { ...day, pins: Math.max(0, day.pins + amount) }
      : day));
  }

  function togglePinterestDay(dayNumber: number) {
    setPinterestDays((current) => current.map((day) => day.day === dayNumber
      ? { ...day, done: !day.done }
      : day));
  }

  function togglePinterestLesson(id: string) {
    setCompletedPinterestLessons((current) => current.includes(id)
      ? current.filter((lessonId) => lessonId !== id)
      : [...current, id]);
  }

  async function enableReminders() {
    setReminderMessage("");
    try {
      if (!("Notification" in window) || !("serviceWorker" in navigator)) throw new Error("Notifications are not supported on this device.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Notifications were not allowed. You can enable them in Chrome settings.");
      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
        });
      }
      const response = await fetch("/.netlify/functions/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      });
      if (!response.ok) throw new Error("The reminder could not be saved yet.");
      localStorage.setItem("glam-reminders", "on");
      setRemindersOn(true);
      setReminderMessage("Daily 8:00 AM reminders are on.");
      await registration.showNotification("Glam reminders are on ✨", {
        body: "Your Morning Glow will meet you here at 8:00 AM.",
        icon: "/glam-app-icon.svg",
      });
    } catch (error) {
      setReminderMessage(error instanceof Error ? error.message : "The reminder could not be enabled.");
    }
  }

  async function speak(text: string) {
    stopSpeaking();
    setVoiceError("");
    setSpeaking(true);
    try {
      const response = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error || "Your voice could not be played.");
      }
      const url = URL.createObjectURL(await response.blob());
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { URL.revokeObjectURL(url); setSpeaking(false); audioRef.current = null; };
      audio.onerror = () => { URL.revokeObjectURL(url); setVoiceError("The audio could not be played."); setSpeaking(false); audioRef.current = null; };
      await audio.play();
    } catch (error) {
      setVoiceError(error instanceof Error ? error.message : "Your voice could not be played.");
      setSpeaking(false);
    }
  }

  function stopSpeaking() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeaking(false);
  }

  const todayGlow = morningGlow[morningIndex];
  const dailyPlanSpeech = `Here is your plan for today. ${tasks.filter((task) => !task.done).map((task) => task.title).join(". ")}. Remember: one main focus, three daily posts, and no all-day rabbit holes.`;
  const totalPinterestPins = pinterestDays.reduce((total, day) => total + day.pins, 0);
  const completedPinterestDays = pinterestDays.filter((day) => day.done).length;
  const nextPinterestDay = pinterestDays.find((day) => !day.done)?.day;
  const currentPinterestLesson = pinterestLessons.find((lesson) => lesson.id === activePinterestLesson) || pinterestLessons[0];
  const pinterestCoursePercent = Math.round((completedPinterestLessons.length / pinterestLessons.length) * 100);

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Glam Command Center home">
          <span className="brand-mark">G</span>
          <span>GLAM <em>COMMAND CENTER</em></span>
        </a>
        <nav aria-label="Page navigation">
          <a href="#today">Today</a><a href="#week">Week</a><a href="#products">Products</a>
        </nav>
        <a className="shop-link" href="https://glamhustlehub.com" target="_blank" rel="noreferrer">SHOP GLAM HUSTLE HUB ↗</a>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow"><span /> YOUR TIME HAS A JOB NOW</div>
        <h1>FOCUS ON <span>WHAT MOVES</span><br />THE BUSINESS.</h1>
        <p>You don't need to do everything today. You need to finish the right things—and then be done.</p>
        <div className="hero-actions">
          <a className="primary" href="#today">START TODAY'S PLAN</a>
          <div className="rule"><strong>THE RULE</strong><span>One main focus. Three daily posts. No all-day rabbit holes.</span></div>
        </div>
      </section>

      <section className="morning-glow" id="morning">
        <div className="morning-intro">
          <span className="kicker">MORNING GLOW</span>
          <h2>Pray. Affirm. Then move.</h2>
          <p>Before the notifications, the platforms, and everybody else's needs—take two minutes for you.</p>
          <div className="voice-controls">
            <button className="voice-primary" disabled={speaking} onClick={() => speak(`Good morning, Glam. Let us begin. Morning prayer. ${todayGlow.prayer} Today's affirmation. ${todayGlow.affirmation} Today's scripture, ${todayGlow.reference}. ${todayGlow.scripture}`)}>{speaking ? "PREPARING MORNING GLOW…" : "▶ PLAY MORNING GLOW"}</button>
            {speaking && <button className="voice-stop" onClick={stopSpeaking}>STOP</button>}
          </div>
          {voiceError && <p className="voice-error" role="alert">{voiceError}</p>}
          <div className="reminder-control">
            <button onClick={enableReminders} disabled={remindersOn}>{remindersOn ? "✓ 8 AM REMINDERS ON" : "🔔 ENABLE 8 AM REMINDERS"}</button>
            {reminderMessage && <span role="status">{reminderMessage}</span>}
          </div>
        </div>
        <div className="morning-cards">
          <article><small>01 / MORNING PRAYER</small><p>{todayGlow.prayer}</p></article>
          <article><small>02 / TODAY'S AFFIRMATION</small><blockquote>“{todayGlow.affirmation}”</blockquote></article>
          <article className="scripture-card"><small>03 / TODAY'S SCRIPTURE</small><blockquote>“{todayGlow.scripture}”</blockquote><strong>{todayGlow.reference}</strong></article>
        </div>
      </section>

      <section className="dashboard" id="today">
        <div className="section-heading">
          <div><span className="kicker">TODAY FIRST</span><h2>{dateLabel}</h2></div>
          <div className="progress-copy"><strong>{percent}%</strong><span>{remaining === 0 ? "You did that. Clock out." : `${remaining} task${remaining === 1 ? "" : "s"} left—then stop.`}</span><button className="read-plan" onClick={() => speak(dailyPlanSpeech)}>🔊 READ MY PLAN</button></div>
        </div>
        <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>

        <div className="today-grid">
          <div className="task-panel">
            {tasks.map((task, index) => (
              <div className={`task ${task.done ? "done" : ""}`} key={task.id}>
                <button className="task-toggle" onClick={() => toggle(task.id)} aria-label={`${task.done ? "Mark incomplete" : "Mark complete"}: ${task.title}`}>
                  <span className="number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="task-copy"><small>{task.tag}</small><strong>{task.title}</strong><em>{task.note}</em></span>
                  <span className="check" aria-hidden="true">{task.done ? "✓" : ""}</span>
                </button>
                <button className="delete-task" onClick={() => removeTask(task.id)} aria-label={`Delete ${task.title}`}>DELETE</button>
              </div>
            ))}
            <form className="add-task" onSubmit={addTask}>
              <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Add one task—only if it truly matters" aria-label="New task" />
              <button type="submit">ADD</button>
            </form>
            <button className="reset" onClick={resetToday}>RESET TODAY</button>
          </div>

          <aside className="time-card">
            <span className="kicker">TIME-BOX IT</span>
            <h3>Your workday has edges.</h3>
            <div className="time-row"><strong>45 MIN</strong><span>Create + post today's first two videos</span></div>
            <div className="time-row"><strong>30 MIN</strong><span>Workshop promo + cross-post</span></div>
            <div className="time-row"><strong>15 MIN</strong><span>Comments and community</span></div>
            <div className="time-row gold"><strong>2 HOURS</strong><span>Today's single deep-work focus</span></div>
            <blockquote>“Done for today” is a business strategy—not laziness.</blockquote>
          </aside>
        </div>
      </section>

      <section className="weekly" id="week">
        <div className="section-heading light"><div><span className="kicker">YOUR WEEKLY RHYTHM</span><h2>Every good idea does not need today.</h2></div><p>Click a day to see its lane. Stay in that lane.</p></div>
        <div className="day-tabs" role="tablist">
          {week.map((item, index) => <button role="tab" aria-selected={activeDay === index} className={activeDay === index ? "active" : ""} onClick={() => setActiveDay(index)} key={item.day}>{item.day}</button>)}
        </div>
        <article className="day-plan">
          <div><span className="plan-number">0{activeDay + 1}</span><span className="kicker">{week[activeDay].day}'S MAIN FOCUS</span><h3>{week[activeDay].focus}</h3><p>{week[activeDay].time} maximum</p></div>
          <ol>{week[activeDay].items.map((item) => <li key={item}><span>✓</span>{item}</li>)}</ol>
          <div className="boundary"><strong>BOUNDARY</strong><p>When this block ends, save the idea and move on. Hyper-focus does not get to steal the whole day.</p></div>
        </article>
      </section>

      <section className="content-system">
        <div className="section-heading"><div><span className="kicker">ONE IDEA, FIVE PLATFORMS</span><h2>Create once. Reuse on purpose.</h2></div></div>
        <div className="flow">
          <a className="source" href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="Open TikTok">
            <small>CREATE HERE FIRST · CLICK TO OPEN ↗</small><strong>TIKTOK</strong><span>Prompt + Word of the Day + workshop promo</span>
          </a>
          <div className="arrow">→</div>
          <div className="platforms">
            <a href="https://www.youtube.com/shorts/" target="_blank" rel="noreferrer">YOUTUBE SHORTS <span>↗</span></a>
            <a href="https://www.snapchat.com/" target="_blank" rel="noreferrer">SNAPCHAT <span>↗</span></a>
            <a href="https://www.pinterest.com/" target="_blank" rel="noreferrer">PINTEREST <span>↗</span></a>
          </div>
        </div>
        <p className="reuse-note">Don't create five separate pieces of content. Change the caption, resize when needed, and keep it moving.</p>
      </section>

      <section className="pinterest">
        <div className="pinterest-studio-intro">
          <div>
            <span className="kicker">PINTEREST GROWTH STUDIO</span>
            <h2>Learn it. Build it. Pin it.</h2>
            <p>A practical Pinterest mini-course built right into your Command Center. Complete the lessons, use the examples, then track the work below.</p>
          </div>
          <div className="course-progress">
            <div><strong>{completedPinterestLessons.length}</strong><span>OF {pinterestLessons.length} LESSONS COMPLETE</span></div>
            <div className="course-progress-track"><span style={{ width: `${pinterestCoursePercent}%` }} /></div>
            <small>{pinterestCoursePercent}% COMPLETE</small>
          </div>
        </div>

        <div className="pinterest-academy">
          <nav className="lesson-nav" aria-label="Pinterest lessons">
            {pinterestLessons.map((lesson) => (
              <button
                className={`${lesson.id === currentPinterestLesson.id ? "active" : ""} ${completedPinterestLessons.includes(lesson.id) ? "complete" : ""}`}
                onClick={() => setActivePinterestLesson(lesson.id)}
                key={lesson.id}
              >
                <span>{completedPinterestLessons.includes(lesson.id) ? "✓" : lesson.number}</span>
                <div><small>{lesson.label}</small><strong>{lesson.title}</strong></div>
              </button>
            ))}
          </nav>

          <article className="lesson-panel" key={currentPinterestLesson.id}>
            <div className="lesson-copy">
              <span className="lesson-number">{currentPinterestLesson.number}</span>
              <small>{currentPinterestLesson.label}</small>
              <h3>{currentPinterestLesson.title}</h3>
              <p>{currentPinterestLesson.intro}</p>
              <ol>
                {currentPinterestLesson.steps.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>)}
              </ol>
              <button className={completedPinterestLessons.includes(currentPinterestLesson.id) ? "lesson-done" : ""} onClick={() => togglePinterestLesson(currentPinterestLesson.id)}>
                {completedPinterestLessons.includes(currentPinterestLesson.id) ? "✓ LESSON COMPLETE" : "MARK LESSON COMPLETE"}
              </button>
            </div>
            <aside className="lesson-example">
              <span>REAL-WORLD EXAMPLE</span>
              <h4>{currentPinterestLesson.exampleTitle}</h4>
              <p>{currentPinterestLesson.example}</p>
              <div className="official-links">
                <a href="https://help.pinterest.com/en/business/article/pin-performance-and-distribution" target="_blank" rel="noreferrer">PIN BEST PRACTICES ↗</a>
                <a href="https://trends.pinterest.com/" target="_blank" rel="noreferrer">PINTEREST TRENDS ↗</a>
              </div>
            </aside>
          </article>
        </div>

        <div className="pinterest-heading">
          <div><span className="kicker">PUT THE LESSONS TO WORK</span><h2>Your 30-day action calendar.</h2><p>Track every day, record how many pins you posted, and see exactly where you left off.</p></div>
          <div className="pinterest-summary">
            <div><strong>{completedPinterestDays}<small>/30</small></strong><span>DAYS DONE</span></div>
            <div><strong>{totalPinterestPins}</strong><span>TOTAL PINS</span></div>
            <div><strong>{nextPinterestDay ? `DAY ${nextPinterestDay}` : "DONE"}</strong><span>{nextPinterestDay ? "UP NEXT" : "SPRINT COMPLETE"}</span></div>
          </div>
        </div>
        <div className="pinterest-calendar" aria-label="30-day Pinterest sprint calendar">
          {pinterestDays.map((day) => (
            <article className={`pinterest-day ${day.done ? "done" : ""} ${day.day === nextPinterestDay ? "current" : ""}`} key={day.day}>
              <div className="pinterest-day-top">
                <span>DAY {String(day.day).padStart(2, "0")}</span>
                <button onClick={() => togglePinterestDay(day.day)} aria-label={`${day.done ? "Mark unfinished" : "Mark complete"}: Pinterest day ${day.day}`}>
                  {day.done ? "✓ DONE" : "MARK DONE"}
                </button>
              </div>
              <div className="day-pin-count"><strong>{day.pins}</strong><span>{day.pins === 1 ? "PIN POSTED" : "PINS POSTED"}</span></div>
              <div className="day-pin-buttons">
                <button onClick={() => changePinterestPins(day.day, -1)} disabled={day.pins === 0} aria-label={`Remove one pin from day ${day.day}`}>−</button>
                <button onClick={() => changePinterestPins(day.day, 1)} aria-label={`Add one pin to day ${day.day}`}>＋ ADD PIN</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="products" id="products">
        <div className="section-heading"><div><span className="kicker">PRODUCT PIPELINE</span><h2>One product at a time.</h2></div><p>Finish → list → promote → then start the next one.</p></div>
        <div className="product-grid">
          {products.map((product, index) => (
            <article key={product.id}>
              <span className="product-index">{String(index + 1).padStart(2, "0")}</span>
              <label className="product-label">
                STATUS
                <select value={product.status} onChange={(event) => updateProduct(product.id, "status", event.target.value)}>
                  {productStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <label className="product-label">
                PRODUCT NAME
                <input value={product.name} onChange={(event) => updateProduct(product.id, "name", event.target.value)} placeholder="What are you creating?" />
              </label>
              <label className="product-label">
                NEXT STEP
                <input value={product.step} onChange={(event) => updateProduct(product.id, "step", event.target.value)} placeholder="What needs to happen next?" />
              </label>
              <label className="product-label">
                IDEAS + UPGRADE NOTES
                <textarea value={product.notes} onChange={(event) => updateProduct(product.id, "notes", event.target.value)} placeholder="Type your theme ideas, colors, bundle details, upgrades, or anything you don't want to forget…" rows={4} />
              </label>
              <div className="product-card-footer">
                <div className="mini-progress"><span style={{ width: productProgress(product.status) }} /></div>
                <button className="remove-product" onClick={() => removeProduct(product.id)} aria-label={`Remove ${product.name || "product"}`}>REMOVE</button>
              </div>
            </article>
          ))}
        </div>
        <button className="add-product" onClick={addProduct}>＋ ADD ANOTHER PRODUCT OR IDEA</button>
      </section>

      <section className="workshop">
        <div><span className="kicker">CURRENT SALES PRIORITY</span><h2>Saturday Workshop</h2><p>Promote it daily without reinventing the post.</p></div>
        <div className="promo-list"><span><b>1</b> Teach one quick win</span><span><b>2</b> Show what they'll leave with</span><span><b>3</b> Tell them exactly how to join</span></div>
        <a href="https://glamhustlehub.com" target="_blank" rel="noreferrer">OPEN YOUR WEBSITE ↗</a>
      </section>

      <footer><div className="brand"><span className="brand-mark">G</span><span>GLAM <em>COMMAND CENTER</em></span></div><p>Protect your focus. Finish the money-moving work. Then go live your damn life.</p><span>glamhustlehub.com</span></footer>
    </main>
  );
}
