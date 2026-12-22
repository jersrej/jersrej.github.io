import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { achievements, coreAchievements } from '../data/achievements';
import { workProjects } from '../data/deck';
import { links } from '../data/links';
import { splitTitle } from '../data/projects';
import { sideQuests } from '../data/sideQuests';
import { accents, looks, type Accent, type Look } from '../hooks/useLook';
import type { Theme } from '../hooks/useTheme';
import { getUnlocked, unlock } from '../utils/achievements';
import { yearsOfExperience, yearsWithReact } from '../utils/constants';
import { Dialog } from './Dialog';

export interface ConsoleActions {
  onClose: () => void;
  setTheme: (theme: Theme) => void;
  chooseLook: (look: Look) => void;
  chooseAccent: (accent: Accent) => void;
  retroUnlocked: boolean;
  openGame: () => void;
  playIdleScene: () => void;
}

type Line = { id: number; input?: string; text: ReactNode };

const PROMPT = 'guest@jersrej:~$';

const sections: Record<string, string> = {
  '~': 'intro',
  '/': 'intro',
  intro: 'intro',
  about: 'about',
  work: 'work',
  projects: 'work',
  quests: 'quests',
  'side-quests': 'quests',
  contact: 'contact'
};

const allProjects = [
  ...workProjects.map((p) => ({ ...p, hash: `work/${p.id}` })),
  ...sideQuests.map((p) => ({ ...p, hash: `quests/${p.id}` }))
];

const listing = (list: { id: string; title: string }[]) =>
  list.map((p) => `${p.id.padEnd(14)}${splitTitle(p.title).name}`).join('\n');

const HELP = `Commands:
  whoami               who this is
  ls [projects|side-quests]
  cat <file>           about.txt, contact.txt
  cd <section>         about, work, side-quests, contact, ~
  open <thing>         a project id, cv, cv-full, github, linkedin
  theme <name>         light, dark, system
  look <name>          classic, terminal, retro
  accent <color>       ${Object.keys(accents).join(', ')}
  achievements         your progress
  game                 play Bug Hunter
  idle                 watch a day in the life
  echo, date, history, clear, exit
Tip: Tab completes, ↑ and ↓ walk through history.`;

const COMMANDS = [
  'help',
  'whoami',
  'ls',
  'cat',
  'cd',
  'open',
  'theme',
  'look',
  'accent',
  'achievements',
  'game',
  'idle',
  'echo',
  'date',
  'history',
  'clear',
  'exit',
  'sudo'
];

const go = (hash: string) => {
  window.location.hash = hash;
};
const openUrl = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

/**
 * A pretend shell, opened with the backtick key or from the command menu. It
 * reads the same data as the slides, so it can list projects, jump to them,
 * open links, and change the theme, look and accent color.
 */
export default function Console(actions: ConsoleActions) {
  const { onClose } = actions;
  const [lines, setLines] = useState<Line[]>([
    {
      id: 0,
      text: `Jerson's portfolio, v${new Date().getFullYear()}. Type \`help\` to look around.`
    }
  ]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const nextId = useRef(1);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [lines]);

  // Commands that move the page close the shell first, so the result is visible
  const leaveAnd = (then: () => void) => {
    onClose();
    then();
  };

  const run = (input: string): ReactNode => {
    const [command = '', ...args] = input.trim().split(/\s+/);
    const arg = args.join(' ').toLowerCase();

    switch (command.toLowerCase()) {
      case '':
        return null;
      case 'help':
      case 'man':
        return HELP;
      case 'whoami':
        return `Jerson Q. Conmigo — Senior Frontend Engineer / Tech Lead.\n${yearsOfExperience} years in web development, ${yearsWithReact} with React.`;
      case 'ls':
        if (arg === 'projects' || arg === 'projects/' || arg === 'work')
          return listing(workProjects);
        if (arg.startsWith('side-quests') || arg === 'quests') return listing(sideQuests);
        return 'about.txt    contact.txt    cv.pdf    cv-full.pdf    projects/    side-quests/';
      case 'cat':
        if (arg === 'about.txt' || arg === 'about')
          return `Senior Frontend Engineer and Tech Lead specializing in React, Next.js and\nTypeScript. E-commerce, healthcare, SaaS, real estate, events and telecom.`;
        if (arg === 'contact.txt' || arg === 'contact')
          return `${links.email}\n${links.emailAlt}\n${links.github}\n${links.linkedin}`;
        if (arg === 'cv.pdf' || arg === 'cv-full.pdf')
          return `cat: ${arg}: binary file. Try \`open ${arg.slice(0, -4)}\`.`;
        return arg ? `cat: ${arg}: No such file` : 'cat: which file? Try `ls`.';
      case 'cd': {
        const project = allProjects.find(
          (p) => arg.replace(/^(projects|side-quests)\//, '') === p.id
        );
        const target = project?.hash ?? sections[arg.replace(/\/$/, '') || '~'];
        if (!target) return `cd: no such section: ${arg}`;
        leaveAnd(() => go(target));
        return null;
      }
      case 'open': {
        const link = {
          cv: links.cvAts,
          'cv-full': links.cvFull,
          github: links.github,
          linkedin: links.linkedin
        }[arg];
        if (link) {
          openUrl(link);
          return `Opening ${arg}…`;
        }
        const project = allProjects.find(
          (p) => p.id === arg || splitTitle(p.title).name.toLowerCase() === arg
        );
        if (!project) return `open: nothing called "${arg}". Try \`ls projects\`.`;
        leaveAnd(() => go(project.hash));
        return null;
      }
      case 'theme':
        if (arg !== 'light' && arg !== 'dark' && arg !== 'system')
          return 'Usage: theme light | dark | system';
        actions.setTheme(arg);
        return `Theme set to ${arg}.`;
      case 'look': {
        if (!(arg in looks)) return `Usage: look ${Object.keys(looks).join(' | ')}`;
        if (arg === 'retro' && !actions.retroUnlocked)
          return 'look: retro is locked. Earn it in Bug Hunter or the idle scene.';
        actions.chooseLook(arg as Look);
        return `Look set to ${arg}.`;
      }
      case 'accent':
        if (!(arg in accents)) return `Usage: accent ${Object.keys(accents).join(' | ')}`;
        actions.chooseAccent(arg as Accent);
        return `Accent set to ${arg}.`;
      case 'achievements': {
        const unlocked = getUnlocked();
        const shown = achievements.filter((a) => !a.season || unlocked.includes(a.id));
        const done = coreAchievements.filter((a) => unlocked.includes(a.id)).length;
        return [
          `${done}/${coreAchievements.length} unlocked`,
          ...shown.map((a) => `${unlocked.includes(a.id) ? '[x]' : '[ ]'} ${a.title}`)
        ].join('\n');
      }
      case 'game':
      case 'bughunter':
        leaveAnd(actions.openGame);
        return null;
      case 'idle':
        leaveAnd(actions.playIdleScene);
        return null;
      case 'echo':
        return args.join(' ');
      case 'date':
        return new Date().toString();
      case 'history':
        return history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n') || '';
      case 'clear':
        setLines([]);
        return null;
      case 'exit':
      case 'quit':
        onClose();
        return null;
      case 'sudo':
        unlock('root');
        if (arg === 'hire jerson' || arg === 'hire me' || arg === 'hire') {
          setTimeout(() => {
            window.location.href = `mailto:${links.email}`;
          }, 900);
          return '[sudo] password for guest: ********\nAccess granted. Opening your mail client…';
        }
        return 'guest is not in the sudoers file. This incident will be reported.\n(Psst: try `sudo hire jerson`.)';
      case 'rm':
        return arg.includes('-rf') ? 'Nice try.' : 'rm: permission denied';
      case 'vim':
      case 'vi':
      case 'nano':
        return `${command}: this terminal only has one exit, and it's \`exit\`.`;
      default:
        return `${command}: command not found. Try \`help\`.`;
    }
  };

  const submit = () => {
    const input = value;
    setValue('');
    setCursor(null);
    if (input.trim()) setHistory((h) => [...h, input]);
    const id = nextId.current;
    nextId.current += 2;
    setLines((l) => [...l, { id, input, text: null }]);
    // Run after logging the input, so `clear` clears it too
    const output = run(input);
    if (output !== null && output !== '') setLines((l) => [...l, { id: id + 1, text: output }]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit();
    else if (e.key === 'ArrowUp' && history.length) {
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setValue(history[next]);
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      const next = cursor + 1;
      setCursor(next < history.length ? next : null);
      setValue(next < history.length ? history[next] : '');
    } else if (e.key === 'Tab') {
      const match = COMMANDS.filter((c) => c.startsWith(value.trim().toLowerCase()));
      if (match.length === 1 && !value.includes(' ')) setValue(`${match[0]} `);
    } else return;
    e.preventDefault();
  };

  return (
    <Dialog
      open
      onClose={onClose}
      label="Terminal"
      // A dark terminal whatever the theme, dropping in from the top like a game console
      className="console mt-[8svh] w-[min(46rem,calc(100vw-2rem))]! border-[#1f3a1f]! bg-[#090e09]! text-[#b8f5b0]!"
    >
      <div
        className="flex h-[min(26rem,70svh)] cursor-text flex-col p-4 font-mono text-[12px] leading-relaxed"
        onClick={() => document.getElementById('console-input')?.focus()}
      >
        <div
          ref={log}
          role="log"
          aria-live="polite"
          // Focusable so keyboard users can scroll back through the output
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto outline-none"
        >
          {lines.map((line) => (
            <div key={line.id} className="whitespace-pre-wrap">
              {line.input !== undefined ? (
                <>
                  <span className="text-[#4cff6a]">{PROMPT}</span> {line.input}
                </>
              ) : (
                line.text
              )}
            </div>
          ))}
        </div>
        <label className="mt-1 flex items-center gap-2">
          <span className="shrink-0 text-[#4cff6a]">{PROMPT}</span>
          <input
            id="console-input"
            data-autofocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Command"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-[#b8f5b0] caret-[#4cff6a] outline-none"
          />
        </label>
      </div>
    </Dialog>
  );
}
