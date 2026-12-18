import { useEffect, useRef, useState } from 'react';
import { GuideCompanion } from './components/GuideCompanion';
import { MuseumNav } from './components/MuseumNav';
import { exhibitionIds } from './museum/exhibitions';
import { GuideVoiceProvider } from './museum/GuideVoice';
import { MuseumProvider, useMuseum } from './museum/MuseumProvider';
import { hrefs, useRoute } from './museum/routes';
import type { Route } from './museum/routes';
import { Collection } from './scenes/Collection';
import { Corridor } from './scenes/Corridor';
import { Exhibition } from './scenes/Exhibition';
import { Exterior } from './scenes/Exterior';
import { FloorPlan } from './scenes/FloorPlan';
import { Reception } from './scenes/Reception';
import { Studio } from './scenes/Studio';

function placeOf(route: Route): string {
  return route.name === 'exhibition' ? `exhibition:${route.id}` : route.name;
}

const titles: Record<string, string> = {
  entrance: 'Beyond the Talk · A Museum of Learning',
  reception: 'Reception · Beyond the Talk',
  gallery: 'Gallery I · Beyond the Talk',
  plan: 'Floor plan · Beyond the Talk',
  collection: 'Your Collection · Beyond the Talk',
  studio: "The Curator's Studio · Beyond the Talk",
  notFound: 'Room not found · Beyond the Talk',
};

function Museum() {
  const route = useRoute(exhibitionIds);
  const { state } = useMuseum();
  const [passOpen, setPassOpen] = useState(false);
  const [lastPlace, setLastPlace] = useState('entrance');
  const place = placeOf(route);
  const first = useRef(true);

  useEffect(() => {
    if (route.name !== 'plan' && route.name !== 'notFound') setLastPlace(place);
    document.title = route.name === 'exhibition' ? `Exhibition · ${route.id} · Beyond the Talk` : titles[route.name] ?? titles.entrance;
    if (first.current) {
      first.current = false;
      return;
    }
    if (route.name !== 'gallery') window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [place]); // eslint-disable-line react-hooks/exhaustive-deps

  const withCompanion = route.name !== 'entrance' && route.name !== 'reception' && route.name !== 'studio' && state.guide;

  return (
    <div className={`museum museum--${route.name}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <MuseumNav place={route.name} passOpen={passOpen} setPassOpen={setPassOpen} />
      {route.name === 'entrance' && <Exterior />}
      {route.name === 'reception' && <Reception />}
      {route.name === 'gallery' && <Corridor />}
      {route.name === 'exhibition' && <Exhibition key={route.id} id={route.id} />}
      {route.name === 'plan' && <FloorPlan here={lastPlace} />}
      {route.name === 'collection' && <Collection />}
      {route.name === 'studio' && <Studio />}
      {route.name === 'notFound' && (
        <main id="main" className="lost">
          <p className="eyebrow">Wayfinding</p>
          <h1>This room does not exist</h1>
          <p>There is no room at “{route.requested}”. The floor plan will get you back on track.</p>
          <p>
            <a className="btn btn--primary" href={hrefs.plan}>Open the floor plan</a> <a className="btn btn--quiet" href={hrefs.entrance}>Back to the entrance</a>
          </p>
        </main>
      )}
      {route.name === 'reception' && state.guide && <GuideCompanion inScene />}
      {withCompanion && <GuideCompanion inScene={route.name === 'gallery'} />}
      {!state.guide && route.name !== 'entrance' && route.name !== 'reception' && (
        <p className="no-guide">
          You are exploring without a guide. <a href={hrefs.reception}>Choose one at reception</a>
        </p>
      )}
    </div>
  );
}

export function App() {
  return (
    <MuseumProvider>
      <GuideVoiceProvider>
        <Museum />
      </GuideVoiceProvider>
    </MuseumProvider>
  );
}
