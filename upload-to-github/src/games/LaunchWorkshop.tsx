import { useState } from 'react';
import { launchLabActivity as config } from '../content/launchlab-activity';
import type { Exhibition } from '../museum/exhibitions';
import { GameResult } from './GameShell';
import { BRIEF_POINTS, ORDER_POINTS, TOOL_POINTS, briefScore, matchScore, move, orderScore } from './scoring';
import { useGame } from './useGame';

/**
 * The Launch Workshop (Exhibition 01). An assembly installation built from the LaunchLab session:
 * station one sharpens a brief, station two places each tool at its bench, station three assembles
 * the launch route in order. Points: 30 + 40 + 30 = 100. Every drag has a button alternative.
 */

const helpful = config.brief.choices.filter((choice) => choice.helpful).map((choice) => choice.id);
const toolAnswers = Object.fromEntries(config.tools.tasks.map((task) => [task.id, task.answer]));
const correctOrder = config.launch.steps.map((step) => step.id);
const stepText = Object.fromEntries(config.launch.steps.map((step) => [step.id, step]));

type Station = 'intro' | 'brief' | 'tools' | 'route' | 'done';

export function LaunchWorkshop({ exhibition }: { exhibition: Exhibition }) {
  const game = useGame(exhibition);
  const [station, setStation] = useState<Station>('intro');
  const [scores, setScores] = useState({ brief: 0, tools: 0, route: 0 });

  const [picked, setPicked] = useState<string[]>([]);
  const [briefChecked, setBriefChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [toolsChecked, setToolsChecked] = useState(false);
  const [order, setOrder] = useState<string[]>(config.launch.initialOrder);
  const [routeChecked, setRouteChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);

  const reset = () => {
    setStation('intro');
    setScores({ brief: 0, tools: 0, route: 0 });
    setPicked([]);
    setBriefChecked(false);
    setAnswers({});
    setToolsChecked(false);
    setOrder(config.launch.initialOrder);
    setRouteChecked(false);
    setHint(false);
    game.replay();
  };

  const next = (to: Station) => {
    setHint(false);
    setStation(to);
  };

  if (game.result) {
    return (
      <GameResult exhibition={exhibition} {...game.result} onReplay={reset} onCollect={game.collected}>
        <ul className="result__breakdown">
          <li>The brief: {scores.brief} of 30</li>
          <li>The tool bench: {scores.tools} of 40</li>
          <li>The launch route: {scores.route} of 30</li>
        </ul>
        <p className="result__recap">{config.tools.recap}</p>
      </GameResult>
    );
  }

  const stations: { id: Station; label: string }[] = [
    { id: 'brief', label: 'I. The brief' },
    { id: 'tools', label: 'II. The tool bench' },
    { id: 'route', label: 'III. The launch route' },
  ];

  return (
    <div className="workshop">
      <ol className="workshop__stations" aria-label="Stations">
        {stations.map((item) => (
          <li key={item.id} aria-current={station === item.id ? 'step' : undefined} className={station === item.id ? 'is-current' : ''}>
            {item.label}
          </li>
        ))}
      </ol>

      {station === 'intro' && (
        <div className="station">
          <p className="station__lead">{config.intro}</p>
          <ul className="station__rules">
            <li>Three stations, about three minutes in all.</li>
            <li>Up to 100 Discovery Points: 10 for each helpful brief addition, 10 for each tool at the right bench, 6 for each step of the route in its place.</li>
            <li>Hints are free. Only your best result counts, so replaying never inflates your points.</li>
          </ul>
          <button
            type="button"
            className="btn btn--primary btn--large"
            onClick={() => {
              game.start();
              next('brief');
            }}
          >
            Begin the installation
          </button>
        </div>
      )}

      {station === 'brief' && (
        <div className="station">
          <h4 className="station__title">The brief</h4>
          <p className="station__prompt">
            A visitor has asked for: <q>{config.brief.startingPrompt}</q> {config.brief.question}
          </p>
          <ul className="choices">
            {config.brief.choices.map((choice) => {
              const on = picked.includes(choice.id);
              const verdict = briefChecked ? (choice.helpful ? 'is-right' : on ? 'is-wrong' : '') : '';
              return (
                <li key={choice.id}>
                  <button
                    type="button"
                    className={`choice${on ? ' is-on' : ''} ${verdict}`}
                    aria-pressed={on}
                    disabled={briefChecked}
                    onClick={() => setPicked((list) => (on ? list.filter((id) => id !== choice.id) : list.length < config.brief.requiredSelections ? [...list, choice.id] : list))}
                  >
                    <span className="choice__label">{choice.label}</span>
                    <span className="choice__text">{choice.text}</span>
                    {briefChecked && (on || choice.helpful) && <span className="choice__feedback">{choice.feedback}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <StationControls
            hint={config.brief.hint}
            showHint={hint}
            onHint={() => setHint(true)}
            checked={briefChecked}
            canCheck={picked.length === config.brief.requiredSelections}
            checkLabel={`Check my three choices (${picked.length} of 3)`}
            onCheck={() => {
              const points = briefScore(picked, helpful);
              setScores((value) => ({ ...value, brief: points }));
              setBriefChecked(true);
              game.react(points === helpful.length * BRIEF_POINTS);
            }}
            score={scores.brief}
            max={30}
            onNext={() => next('tools')}
          />
        </div>
      )}

      {station === 'tools' && (
        <div className="station">
          <h4 className="station__title">The tool bench</h4>
          <p className="station__prompt">{config.tools.framing}</p>
          <div className="bench-tools" aria-label="Tools you can drag onto a bench">
            {config.tools.tools.map((tool) => (
              <span key={tool} className="tool-chip" draggable={!toolsChecked} onDragStart={(event) => event.dataTransfer.setData('text/plain', tool)}>
                {tool}
              </span>
            ))}
          </div>
          <ul className="benches">
            {config.tools.tasks.map((task) => {
              const answer = answers[task.id] ?? '';
              const verdict = toolsChecked ? (answer === task.answer ? 'is-right' : 'is-wrong') : '';
              return (
                <li
                  key={task.id}
                  className={`bench-row ${verdict}`}
                  onDragOver={(event) => !toolsChecked && event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const tool = event.dataTransfer.getData('text/plain');
                    if (tool && !toolsChecked) setAnswers((value) => ({ ...value, [task.id]: tool }));
                  }}
                >
                  <label htmlFor={`bench-${task.id}`} className="bench-row__task">
                    {task.task}
                  </label>
                  <select id={`bench-${task.id}`} value={answer} disabled={toolsChecked} onChange={(event) => setAnswers((value) => ({ ...value, [task.id]: event.target.value }))}>
                    <option value="">Choose a tool</option>
                    {config.tools.tools.map((tool) => (
                      <option key={tool} value={tool}>
                        {tool}
                      </option>
                    ))}
                  </select>
                  {toolsChecked && answer !== task.answer && (
                    <p className="bench-row__fix">
                      In the session: <strong>{task.answer}</strong>. {task.correction}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          {toolsChecked && <p className="station__aside">{config.tools.alternativeNote}</p>}
          <StationControls
            hint={config.tools.hint}
            showHint={hint}
            onHint={() => setHint(true)}
            checked={toolsChecked}
            canCheck={config.tools.tasks.every((task) => answers[task.id])}
            checkLabel="Check the benches"
            onCheck={() => {
              const points = matchScore(answers, toolAnswers, TOOL_POINTS);
              setScores((value) => ({ ...value, tools: points }));
              setToolsChecked(true);
              game.react(points === config.tools.tasks.length * TOOL_POINTS);
            }}
            score={scores.tools}
            max={40}
            onNext={() => next('route')}
          />
        </div>
      )}

      {station === 'route' && (
        <div className="station">
          <h4 className="station__title">The launch route</h4>
          <p className="station__prompt">{config.launch.framing} Put the five steps in the order they have to happen. Drag a step, or use the arrows.</p>
          <ol className="route">
            {order.map((id, index) => {
              const verdict = routeChecked ? (correctOrder[index] === id ? 'is-right' : 'is-wrong') : '';
              return (
                <li
                  key={id}
                  className={`route__step ${verdict}${dragging === id ? ' is-dragging' : ''}`}
                  draggable={!routeChecked}
                  onDragStart={() => setDragging(id)}
                  onDragEnd={() => setDragging(null)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (dragging && dragging !== id) setOrder((list) => move(list, list.indexOf(dragging), index));
                  }}
                >
                  <span className="route__num">{index + 1}</span>
                  <span className="route__text">{stepText[id].text}</span>
                  {!routeChecked && (
                    <span className="route__moves">
                      <button type="button" aria-label={`Move "${stepText[id].text}" earlier`} disabled={index === 0} onClick={() => setOrder((list) => move(list, index, index - 1))}>
                        ↑
                      </button>
                      <button type="button" aria-label={`Move "${stepText[id].text}" later`} disabled={index === order.length - 1} onClick={() => setOrder((list) => move(list, index, index + 1))}>
                        ↓
                      </button>
                    </span>
                  )}
                  {routeChecked && correctOrder[index] !== id && <span className="route__fix">{stepText[id].dependency}</span>}
                </li>
              );
            })}
          </ol>
          {routeChecked && (
            <p className="station__aside">
              The order from the session: {correctOrder.map((id, index) => `${index + 1}. ${stepText[id].text}`).join(' ')}
            </p>
          )}
          <StationControls
            hint={config.launch.hint}
            showHint={hint}
            onHint={() => setHint(true)}
            checked={routeChecked}
            canCheck
            checkLabel="Check the route"
            onCheck={() => {
              const points = orderScore(order, correctOrder);
              setScores((value) => ({ ...value, route: points }));
              setRouteChecked(true);
              game.react(points === correctOrder.length * ORDER_POINTS);
            }}
            score={scores.route}
            max={30}
            nextLabel="Finish the installation"
            onNext={() => game.finish(scores.brief + scores.tools + scores.route)}
          />
        </div>
      )}
    </div>
  );
}

export function StationControls({
  hint,
  showHint,
  onHint,
  checked,
  canCheck,
  checkLabel,
  onCheck,
  score,
  max,
  onNext,
  nextLabel = 'Next station',
}: {
  hint: string;
  showHint: boolean;
  onHint: () => void;
  checked: boolean;
  canCheck: boolean;
  checkLabel: string;
  onCheck: () => void;
  score: number;
  max: number;
  onNext: () => void;
  nextLabel?: string;
}) {
  return (
    <div className="station__controls">
      {showHint ? (
        <p className="station__hint" role="note">
          <span>Hint</span> {hint}
        </p>
      ) : (
        !checked && (
          <button type="button" className="btn btn--quiet" onClick={onHint}>
            Show a hint
          </button>
        )
      )}
      <div aria-live="polite" className="station__live">
        {checked && (
          <p className="station__score">
            {score === max ? 'All correct.' : 'Some pieces are out of place. The corrections are shown above.'} <strong>{score} of {max}</strong> points at this station.
          </p>
        )}
      </div>
      {checked ? (
        <button type="button" className="btn btn--primary" onClick={onNext}>
          {nextLabel} <span aria-hidden="true">→</span>
        </button>
      ) : (
        <button type="button" className="btn btn--primary" onClick={onCheck} disabled={!canCheck}>
          {checkLabel}
        </button>
      )}
    </div>
  );
}
