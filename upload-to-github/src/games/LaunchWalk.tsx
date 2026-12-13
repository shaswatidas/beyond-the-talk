import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { guides } from '../museum/guides';
import { GuideFigure } from '../components/GuideFigure';
import type { GuideState } from '../components/GuideFigure';
import { launchLabActivity as config } from '../content/launchlab-activity';
import type { Exhibition } from '../museum/exhibitions';
import { useMuseum } from '../museum/MuseumProvider';
import { GameResult } from './GameShell';
import { StationControls } from './StationControls';
import { ORDER_POINTS, TOOL_POINTS, briefScore, matchScore, orderScore, stableShuffle } from './scoring';
import { useGame } from './useGame';

/**
 * The Launch Walk (Exhibition 01). A playable walk along a harbour: your guide walks left and right
 * (arrow keys, A and D, the on-screen buttons, or by clicking where to go) and interacts with what
 * stands in the lane. Station one: pick up the three brief additions that help. Station two: answer
 * each task at the bench of the tool that does it. Station three: visit the five steps of the launch
 * route in the order they have to happen. Points: 30 + 40 + 30 = 100, scored by the same rules as
 * before, so the maximum can never be exceeded. Everything also works without the keyboard.
 */

const helpful = config.brief.choices.filter((choice) => choice.helpful).map((choice) => choice.id);
const toolAnswers = Object.fromEntries(config.tools.tasks.map((task) => [task.id, task.answer]));
const correctOrder = config.launch.steps.map((step) => step.id);
const stepById = Object.fromEntries(config.launch.steps.map((step) => [step.id, step]));
/** Short signpost names for the five launch steps; the full wording shows in the caption. */
const STEP_NAMES: Record<string, string> = {
  brief: 'Brief and design',
  build: 'Build and check',
  push: 'Commit and push',
  deploy: 'Connect and deploy',
  verify: 'Open the live link',
};

type Station = 'intro' | 'brief' | 'tools' | 'route';
type Mark = 'right' | 'wrong' | 'taken' | '';

interface Spot {
  id: string;
  x: number;
  label: string;
  text: string;
  mark: Mark;
  badge?: string;
}

const REACH = 5.5; // how close (in % of the lane) counts as standing at something
const SPEED = 51; // % of the lane per second (1.5x the original 34)

/** Walking and interaction for one stage: position, facing, keyboard and button control, click-to-walk. */
function useWalker(active: boolean, spots: Spot[], onInteract: (spot: Spot) => void) {
  const [x, setX] = useState(8);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [moving, setMoving] = useState(false);
  const xRef = useRef(8);
  const held = useRef({ left: false, right: false });
  const target = useRef<{ x: number; spotId: string | null } | null>(null);
  const spotsRef = useRef(spots);
  const interactRef = useRef(onInteract);
  spotsRef.current = spots;
  interactRef.current = onInteract;

  const near = useCallback((at: number) => {
    let best: Spot | null = null;
    for (const spot of spotsRef.current) {
      const distance = Math.abs(spot.x - at);
      if (distance <= REACH && (!best || distance < Math.abs(best.x - at))) best = spot;
    }
    return best;
  }, []);

  const act = useCallback(() => {
    const spot = near(xRef.current);
    if (spot) interactRef.current(spot);
  }, [near]);

  useEffect(() => {
    if (!active) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let dir = 0;
      let limit = Infinity;
      if (held.current.left) dir -= 1;
      if (held.current.right) dir += 1;
      if (dir !== 0) target.current = null;
      else if (target.current) {
        const gap = target.current.x - xRef.current;
        if (Math.abs(gap) < 0.6) {
          const spotId = target.current.spotId;
          target.current = null;
          const spot = spotsRef.current.find((item) => item.id === spotId);
          if (spot) interactRef.current(spot);
        } else {
          dir = gap > 0 ? 1 : -1;
          limit = Math.abs(gap); // never overshoot the spot at the faster pace
        }
      }
      if (dir !== 0) {
        const next = Math.max(4, Math.min(96, xRef.current + dir * Math.min(SPEED * dt, limit)));
        xRef.current = next;
        setX(next);
        setFacing(dir > 0 ? 1 : -1);
        setMoving(true);
      } else setMoving((value) => (value ? false : value));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const hold = (side: 'left' | 'right', on: boolean) => {
    held.current[side] = on;
  };
  const walkTo = (at: number, spotId: string | null = null) => {
    target.current = { x: at, spotId };
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') hold('left', true);
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') hold('right', true);
    else if (key === ' ' || key === 'Enter') {
      if (event.target instanceof HTMLButtonElement) return;
      act();
    } else return;
    event.preventDefault();
  };
  const onKeyUp = (event: React.KeyboardEvent) => {
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') hold('left', false);
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') hold('right', false);
  };
  const reset = (to = 8) => {
    xRef.current = to;
    setX(to);
    target.current = null;
    held.current = { left: false, right: false };
  };
  return { x, facing, moving, nearSpot: near(x), hold, walkTo, act, onKeyDown, onKeyUp, reset };
}

export function LaunchWalk({ exhibition }: { exhibition: Exhibition }) {
  const game = useGame(exhibition);
  const { state } = useMuseum();
  const guideId = state.guide ?? 'hazel';
  const [station, setStation] = useState<Station>('intro');
  const [scores, setScores] = useState({ brief: 0, tools: 0, route: 0 });
  const [hint, setHint] = useState(false);
  const calm = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Station one: the brief additions picked up.
  const choices = useMemo(() => stableShuffle(config.brief.choices, 7), []);
  const [picked, setPicked] = useState<string[]>([]);
  const [briefChecked, setBriefChecked] = useState(false);
  // Station two: the answer given for each task, one task at a time.
  const [answers, setAnswers] = useState<Record<string, string>>({});
  // Station three: the order the steps were visited in.
  const stepsShuffled = useMemo(() => stableShuffle(config.launch.steps, 11), []);
  const [visits, setVisits] = useState<string[]>([]);

  const toolsDone = config.tools.tasks.every((task) => answers[task.id]);
  const currentTask = config.tools.tasks.find((task) => !answers[task.id]);
  const routeDone = visits.length === correctOrder.length;
  const [flash, setFlash] = useState<{ tone: 'good' | 'bad'; text: string } | null>(null);
  const [pose, setPose] = useState<GuideState | null>(null);
  const poseTimer = useRef<number>();
  const showPose = (next: GuideState) => {
    setPose(next);
    window.clearTimeout(poseTimer.current);
    poseTimer.current = window.setTimeout(() => setPose(null), 1300);
  };
  useEffect(() => () => window.clearTimeout(poseTimer.current), []);

  const spots: Spot[] = useMemo(() => {
    if (station === 'brief') {
      return choices.map((choice, index) => {
        const on = picked.includes(choice.id);
        const mark: Mark = briefChecked ? (choice.helpful ? (on ? 'right' : '') : on ? 'wrong' : '') : on ? 'taken' : '';
        return { id: choice.id, x: 14 + index * 18, label: choice.label, text: choice.text, mark };
      });
    }
    if (station === 'tools') {
      return config.tools.tools.map((tool, index) => {
        return { id: tool, x: 16 + index * 22.7, label: tool, text: `The ${tool} bench.`, mark: '' as Mark };
      });
    }
    if (station === 'route') {
      return stepsShuffled.map((step, index) => {
        const at = visits.indexOf(step.id);
        const mark: Mark = at < 0 ? '' : correctOrder[at] === step.id ? 'right' : 'wrong';
        return { id: step.id, x: 14 + index * 18, label: STEP_NAMES[step.id], text: step.text, mark, badge: at < 0 ? undefined : String(at + 1) };
      });
    }
    return [];
  }, [station, choices, picked, briefChecked, answers, stepsShuffled, visits]);

  const interact = (spot: Spot) => {
    if (station === 'brief') {
      if (briefChecked || picked.includes(spot.id)) return;
      if (picked.length >= config.brief.requiredSelections) {
        setFlash({ tone: 'bad', text: 'Your hands are full. Put one back by choosing it again.' });
        return;
      }
      const next = [...picked, spot.id];
      setPicked(next);
      if (next.length < config.brief.requiredSelections) {
        setFlash(null);
        showPose('point');
        return;
      }
      // Three in hand: the guide checks them straight away.
      const wrong = next.filter((id) => !helpful.includes(id));
      if (wrong.length === 0) {
        const points = briefScore(next, helpful);
        setScores((value) => ({ ...value, brief: points }));
        setBriefChecked(true);
        setFlash({ tone: 'good', text: 'All three help. Well chosen. Head to the next station when you are ready.' });
        showPose('celebrate');
        game.react(true);
      } else {
        const names = wrong.map((id) => `"${config.brief.choices.find((choice) => choice.id === id)!.label}"`).join(' and ');
        setFlash({
          tone: 'bad',
          text: `${wrong.length === 1 ? 'One of these is' : `${wrong.length} of these are`} not right: ${names}. ${wrong.length === 1 ? 'It does' : 'They do'} not help the brief. Choose ${wrong.length === 1 ? 'it' : 'one'} again to put ${wrong.length === 1 ? 'it' : 'it'} back, then pick another.`,
        });
        showPose('think');
      }
    } else if (station === 'tools') {
      if (!currentTask || toolsDone) return;
      const right = spot.id === currentTask.answer;
      setAnswers((value) => ({ ...value, [currentTask.id]: spot.id }));
      setFlash(
        right
          ? { tone: 'good', text: `Correct. "${currentTask.task}" belongs at ${currentTask.answer}. ${currentTask.correction}` }
          : { tone: 'bad', text: `Not this one. You took "${currentTask.task}" to ${spot.label}, but in the session it was ${currentTask.answer}. ${currentTask.correction}` },
      );
      showPose(right ? 'celebrate' : 'think');
    } else if (station === 'route') {
      if (visits.includes(spot.id)) {
        // Choosing a placed step again takes it back, and the later steps move up.
        setVisits((list) => list.filter((id) => id !== spot.id));
        setFlash({ tone: 'good', text: `Taken back: "${spot.label}". The steps after it have moved up one place.` });
        showPose('idle');
        return;
      }
      if (routeDone) return;
      const index = visits.length;
      const right = correctOrder[index] === spot.id;
      setVisits((list) => [...list, spot.id]);
      setFlash(right ? { tone: 'good', text: 'That is the right step to take now.' } : { tone: 'bad', text: stepById[spot.id].dependency });
      showPose(right ? 'point' : 'think');
    }
  };

  const walker = useWalker(station !== 'intro', spots, (spot) => {
    // Choosing a picked brief card again puts it back, until the brief is locked.
    if (station === 'brief' && !briefChecked && picked.includes(spot.id)) {
      setPicked((list) => list.filter((id) => id !== spot.id));
      setFlash(null);
      return;
    }
    interact(spot);
  });

  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (station !== 'intro') stageRef.current?.focus({ preventScroll: true });
  }, [station]);

  const go = (to: Station) => {
    setHint(false);
    setFlash(null);
    walker.reset();
    setStation(to);
  };
  const reset = () => {
    setStation('intro');
    setScores({ brief: 0, tools: 0, route: 0 });
    setPicked([]);
    setBriefChecked(false);
    setAnswers({});
    setVisits([]);
    setFlash(null);
    setHint(false);
    walker.reset();
    game.replay();
  };

  if (game.result) {
    return (
      <GameResult exhibition={exhibition} {...game.result} onReplay={reset} onCollect={game.collected}>
        <ul className="result__breakdown">
          <li>The brief: {scores.brief} of 30</li>
          <li>The tool benches: {scores.tools} of 40</li>
          <li>The launch route: {scores.route} of 30</li>
        </ul>
        <p className="result__recap">{config.tools.recap}</p>
      </GameResult>
    );
  }

  const stations: { id: Station; label: string }[] = [
    { id: 'brief', label: 'I. The brief' },
    { id: 'tools', label: 'II. The tool benches' },
    { id: 'route', label: 'III. The launch route' },
  ];

  const caption = walker.nearSpot;
  const guideState: GuideState = pose ?? (walker.moving ? 'walk' : 'idle');

  return (
    <div className="workshop lw">
      <ol className="workshop__stations" aria-label="Stations">
        {stations.map((item) => (
          <li key={item.id} aria-current={station === item.id ? 'step' : undefined} className={station === item.id ? 'is-current' : ''}>
            {item.label}
          </li>
        ))}
      </ol>

      {station === 'intro' && (
        <div className="station">
          <p className="station__lead">
            This is a short learning simulation. Nothing is built or published.
          </p>
          <ul className="station__rules">
            <li>Walk with the arrow keys or A and D, hold the on-screen arrows, or click where you want to go. Press Space or Enter, or the Choose button, to act.</li>
            <li>Up to 100 Discovery Points: 10 for each helpful brief addition, 10 for each task at the right bench, 6 for each step of the route in its place.</li>
            <li>Hints are free. Only your best result counts, so replaying never inflates your points.</li>
          </ul>
          <button
            type="button"
            className="btn btn--primary btn--large"
            onClick={() => {
              game.start();
              go('brief');
            }}
          >
            Begin the walk
          </button>
        </div>
      )}

      {station !== 'intro' && (
        <div className="station lw__station">
          <h4 className="station__title">
            {station === 'brief' && 'The brief'}
            {station === 'tools' && 'The tool benches'}
            {station === 'route' && 'The launch route'}
          </h4>
          <p className="station__prompt lw__task">
            {station === 'brief' && (
              <>
                A visitor has asked for: <q>{config.brief.startingPrompt}</q> {config.brief.question} Pick up {config.brief.requiredSelections}.
              </>
            )}
            {station === 'tools' &&
              (currentTask ? (
                <>
                  Your goal: match each of the {config.tools.tasks.length} tasks to the tool used for it in the session. Walk to a bench, then press Choose.
                  <span className="lw__now">
                    Now: task {config.tools.tasks.indexOf(currentTask) + 1} of {config.tools.tasks.length}. Which tool is used to <strong>{currentTask.task.charAt(0).toLowerCase() + currentTask.task.slice(1)}</strong>?
                  </span>
                </>
              ) : (
                `All ${config.tools.tasks.length} tasks are placed. You got ${config.tools.tasks.filter((task) => answers[task.id] === task.answer).length} right.`
              ))}
            {station === 'route' && <>{config.launch.framing} Visit the five steps in the order they have to happen. Changed your mind? Choose a numbered step again to take it back.</>}
          </p>

          {station === 'tools' && (
            <ol className="lw__tasklist" aria-label="Tasks and your choices">
              {config.tools.tasks.map((task, index) => {
                const given = answers[task.id];
                const state = !given ? (currentTask?.id === task.id ? 'now' : 'todo') : given === task.answer ? 'right' : 'wrong';
                return (
                  <li key={task.id} className={`is-${state}`}>
                    <span className="lw__tasknum">{state === 'right' ? '✓' : state === 'wrong' ? '✗' : index + 1}</span>
                    <span className="lw__tasktext">{task.task}</span>
                    <span className="lw__taskpick">
                      {!given ? (state === 'now' ? 'choose a bench' : '') : given === task.answer ? given : `you chose ${given}, answer: ${task.answer}`}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          <div
            ref={stageRef}
            className={`lw__stage lw__stage--${station}`}
            tabIndex={0}
            role="application"
            aria-label="The harbour. Use the left and right arrow keys to walk, and Space to choose what you are standing at."
            onKeyDown={walker.onKeyDown}
            onKeyUp={walker.onKeyUp}
            onBlur={() => {
              walker.hold('left', false);
              walker.hold('right', false);
            }}
          >
            <div className="lw__sea" aria-hidden="true" />
            <div className="lw__quay" aria-hidden="true" />
            {spots.map((spot) => (
              <button
                key={spot.id}
                type="button"
                className={`lw__spot lw__spot--${station} ${spot.mark ? `is-${spot.mark}` : ''}${caption?.id === spot.id ? ' is-near' : ''}`}
                style={{ left: `${spot.x}%` }}
                onClick={() => walker.walkTo(spot.x, spot.id)}
                aria-label={`${spot.label}. ${spot.text}`}
              >
                {spot.badge && <span className="lw__badge">{spot.badge}</span>}
                <span className="lw__sign">{spot.label}</span>
                <span className="lw__post" aria-hidden="true" />
              </button>
            ))}
            {(station === 'brief' || station === 'tools') && flash && (
              <div className={`lw__bubble is-${flash.tone}`} role="status" style={walker.x > 50 ? { left: '3%' } : { right: '3%' }}>
                <strong>{guides[guideId].name}</strong>
                {flash.text}
              </div>
            )}
            <div className="lw__guide" style={{ left: `${walker.x}%` }} aria-hidden="true">
              <GuideFigure guide={guideId} state={guideState} facing={walker.facing} calm={calm} height={170} />
            </div>
          </div>

          <div className="lw__pad">
            <button
              type="button"
              className="lw__arrow"
              aria-label="Walk left"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                walker.hold('left', true);
              }}
              onPointerUp={() => walker.hold('left', false)}
              onPointerCancel={() => walker.hold('left', false)}
            >
              ◀
            </button>
            <button type="button" className="btn btn--primary lw__act" onClick={walker.act} disabled={!caption}>
              {caption ? `Choose: ${caption.label}` : 'Walk up to something'}
            </button>
            <button
              type="button"
              className="lw__arrow"
              aria-label="Walk right"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                walker.hold('right', true);
              }}
              onPointerUp={() => walker.hold('right', false)}
              onPointerCancel={() => walker.hold('right', false)}
            >
              ▶
            </button>
          </div>

          <div className="lw__caption" aria-live="polite">
            {flash && station !== 'tools' ? (
              <p className={`lw__flash is-${flash.tone}`}>{flash.text}</p>
            ) : caption ? (
              <p>
                <strong>{caption.label}.</strong> {caption.text}
              </p>
            ) : (
              <p className="lw__idle">Walk along the harbour. What you stand beside is described here.</p>
            )}
            {station === 'brief' && (
              <p className="lw__tray">
                In your hands: {picked.length === 0 ? 'nothing yet' : picked.map((id) => config.brief.choices.find((choice) => choice.id === id)!.label).join(', ')} ({picked.length} of{' '}
                {config.brief.requiredSelections})
              </p>
            )}
            {station === 'brief' && briefChecked && (
              <ul className="lw__feedback">
                {config.brief.choices
                  .filter((choice) => picked.includes(choice.id) || choice.helpful)
                  .map((choice) => (
                    <li key={choice.id} className={choice.helpful ? 'is-right' : 'is-wrong'}>
                      <strong>{choice.label}.</strong> {choice.feedback}
                    </li>
                  ))}
              </ul>
            )}
            {station === 'route' && routeDone && (
              <p className="station__aside">
                The order from the session: {correctOrder.map((id, index) => `${index + 1}. ${stepById[id].text}`).join(' ')}
              </p>
            )}
            {station === 'tools' && toolsDone && <p className="station__aside">{config.tools.alternativeNote}</p>}
          </div>

          {station === 'brief' && (
            <StationControls
              hint={config.brief.hint}
              showHint={hint}
              onHint={() => setHint(true)}
              checked={briefChecked}
              canCheck={false}
              checkLabel={`Pick the three that help (${picked.length} of ${config.brief.requiredSelections})`}
              onCheck={() => undefined}
              score={scores.brief}
              max={30}
              onNext={() => go('tools')}
            />
          )}
          {station === 'tools' && (
            <StationControls
              hint={config.tools.hint}
              showHint={hint}
              onHint={() => setHint(true)}
              checked={toolsDone}
              canCheck={false}
              checkLabel="Take each task to a bench"
              onCheck={() => undefined}
              score={matchScore(answers, toolAnswers, TOOL_POINTS)}
              max={40}
              onNext={() => {
                const points = matchScore(answers, toolAnswers, TOOL_POINTS);
                setScores((value) => ({ ...value, tools: points }));
                game.react(points === config.tools.tasks.length * TOOL_POINTS);
                go('route');
              }}
            />
          )}
          {station === 'route' && (
            <StationControls
              hint={config.launch.hint}
              showHint={hint}
              onHint={() => setHint(true)}
              checked={routeDone}
              canCheck={false}
              checkLabel="Visit all five steps"
              onCheck={() => undefined}
              score={orderScore(visits, correctOrder)}
              max={30}
              nextLabel="Finish the walk"
              onNext={() => {
                const points = orderScore(visits, correctOrder);
                setScores((value) => ({ ...value, route: points }));
                game.react(points === correctOrder.length * ORDER_POINTS);
                game.finish(scores.brief + scores.tools + points);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
