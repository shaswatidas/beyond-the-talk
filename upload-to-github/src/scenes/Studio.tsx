import { useEffect } from 'react';
import { GuideFigure } from '../components/GuideFigure';
import { guideList, guides } from '../museum/guides';
import { useGuideVoice } from '../museum/GuideVoice';
import { useMuseum } from '../museum/MuseumProvider';

/**
 * The Curator's Studio (About). Only supplied facts are used; everything else is a clearly
 * labelled placeholder for Shaswati to write.
 */
function Placeholder({ children }: { children: string }) {
  return <p className="placeholder-note"><strong>To be written by Shaswati.</strong> {children}</p>;
}

export function Studio() {
  const { state } = useMuseum();
  const { speak } = useGuideVoice();
  const guide = state.guide ? guides[state.guide] : null;
  useEffect(() => {
    window.scrollTo(0, 0);
    if (guide) speak('studio', guide.dialogue.studio);
  }, [guide, speak]);

  return (
    <main id="main" className="studio">
      <section className="desk" aria-label="The curator's desk">
        <div className="desk__wall" aria-hidden="true">
          <div className="pinboard">
            <span className="swatch" style={{ background: '#F1EEE6' }} />
            <span className="swatch" style={{ background: '#262724' }} />
            <span className="swatch" style={{ background: '#792F3D' }} />
            <span className="swatch" style={{ background: '#777D68' }} />
            <span className="swatch" style={{ background: '#C4B8A5' }} />
            <span className="pin-note">Bodoni Moda / Manrope</span>
            <span className="pin-note pin-note--plan">Plan: atrium, corridor, rooms 01 to 03</span>
          </div>
          <div className="sketches">
            {guideList.map((item) => (
              <div key={item.id} className="sketch">
                <GuideFigure guide={item.id} state="idle" calm shadow={false} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="desk__top" aria-hidden="true">
          <span className="desk__book" />
          <span className="desk__book desk__book--b" />
          <span className="desk__journal">Museum development journal</span>
          <span className="desk__pencil" />
        </div>
        <figure className="desk__photo">
          <img src="/images/shaswati-das.jpg" alt="Portrait of Shaswati Das" decoding="async" />
        </figure>
      </section>

      <div className="studio__text">
        <p className="eyebrow">Founder and curator</p>
        <h1 className="studio__title">The Curator&apos;s Studio</h1>
        <h2 className="studio__name">Shaswati Das</h2>
        <p className="studio__lede">
          Some ideas stay with you long after a talk ends. I am Shaswati Das, studying for an MSc in Marketing Management and Digital at
          ESSEC Business School in Singapore, and I am drawn to the places where creativity meets evidence: advertising, storytelling,
          brand strategy, and analytics. Guest speakers have a way of opening doors into those worlds, sometimes with a single remark I
          keep turning over for days.
        </p>
        <p>
          Beyond the Talk is where I follow those ideas further. It is a record of what each speaker shared, what I took from it, and how,
          little by little, it is shaping the marketer I am becoming.
        </p>

        <dl className="studio__facts">
          <div><dt>Academic background</dt><dd>MSc in Marketing Management and Digital, ESSEC Business School, Singapore</dd></div>
          <div><dt>Interests</dt><dd>Advertising, storytelling, brand strategy and analytics</dd></div>
        </dl>

        <h3 className="studio__h">Approach to learning and creative philosophy</h3>
        <Placeholder>Her approach to learning, her creative philosophy, and her interest in understanding people, ideas and brands.</Placeholder>

        <h3 className="studio__h">Links and contact</h3>
        <Placeholder>Portfolio link, LinkedIn link and contact details.</Placeholder>

        <h3 className="studio__h">Behind the museum</h3>
        <ol className="process">
          <li>
            <strong>Initial concept.</strong> The LaunchLab session ended with a task: build a website with a tab for each guest speaker
            session, using the tools it introduced. Beyond the Talk began as that response.
          </li>
          <li>
            <strong>First iteration.</strong> An editorial learning journal, styled like a magazine, with one page per session and an
            interactive challenge in each.
          </li>
          <li>
            <strong>This iteration.</strong> A rethink as a museum of learning: each lecture becomes an exhibition, each learning an
            artefact, and a guide walks with the visitor.
          </li>
          <li>
            <strong>Game design reasoning.</strong> Each installation is chosen from what its lecture teaches. LaunchLab was about a
            process, so its installation is an assembly; the AI marketing team was about handoffs, so its installation is a relay.
          </li>
          <li>
            <strong>Character development.</strong> The three guides are written and rigged; their hand-painted portraits are being
            commissioned. The figures shown now are placeholders.
          </li>
        </ol>
        <Placeholder>Creative research, visual inspiration, wireframes, design iterations, user testing and future improvements. No user testing has been carried out yet, so none is reported.</Placeholder>
      </div>
    </main>
  );
}
