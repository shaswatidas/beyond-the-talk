import type { Session } from './types';
import { launchLabActivity } from './launchlab-activity';
import { launchLabSlides } from './launchlab-slides';
import { nickGohSlides } from './nick-goh-slides';
import { nickGohFlashcards } from './nick-goh-flashcards';
import { linkedInQuiz } from './linkedin-quiz';
import { linkedInSlides } from './linkedin-slides';
import { capeSlides } from './cape-slides';

/**
 * The session collection. Add a new real session by appending an entry here.
 * The homepage collection, the session tabs, and the session routes are all generated from this list.
 */
export const sessions: Session[] = [
  {
    id: 'launchlab',
    order: 1,
    navLabel: 'LaunchLab',
    title: 'From idea to website',
    collectionContext: 'LaunchLab · Building with artificial intelligence',
    topicLabel: 'LaunchLab: designing, building, and publishing with artificial intelligence',
    coverImage: '/images/cover-launchlab.jpg',
    date: '2026-10-09',
    speakerContext: 'LaunchLab',
    speakers: [
      {
        name: 'Yibo Yang',
        image: '/images/yibo-yang.jpg',
        initials: 'Y',
        imagePosition: '50% 40%',
        linkedin: 'https://www.linkedin.com/in/yiboyang8/',
      },
      {
        name: 'Rishabh Modi',
        image: '/images/rishabh-modi.jpg',
        initials: 'R',
        imagePosition: '50% 35%',
        linkedin: 'https://www.linkedin.com/in/rishabh-modi-2b0b06307/',
      },
      {
        name: 'Nirvan Anand',
        image: '/images/nirvan-anand.jpg',
        initials: 'N',
        imagePosition: '50% 25%',
        linkedin: 'https://www.linkedin.com/in/nirvan-anand-597133407/',
      },
    ],
    summary: {
      heading: 'The session in brief',
      headingAccent: 'in brief',
      intro: 'LaunchLab walked us through one route from an idea to a live website, in three parts.',
      parts: [
        {
          title: 'Design and build.',
          text: 'Claude Design shapes how a website looks from a written description, without code. The speakers showed how much a detailed prompt helps: naming a role, a goal, an audience, the pages, a style, the key features, and the expected output. The finished design is handed to Claude Code, which works inside a project to build, change, and debug it.',
        },
        {
          title: 'Store and publish.',
          text: 'GitHub keeps a project\'s files and their history in a repository, using commits, pushes, pull requests, and merges. Vercel connects to that repository, builds the website, and hosts it at a public link, with a preview for each pull request. tiiny.host and Lovable were presented as simpler alternatives.',
        },
        {
          title: 'What a basic website cannot do.',
          text: 'On its own, a website does not remember its visitors and cannot show live information. Logging in depends on a database of users and temporary tokens, and Supabase was presented as one way to add both.',
        },
      ],
      closing:
        'The session ended with a task: build a website with a tab for each guest speaker session, using these tools. Beyond the Talk is my response to that task.',
    },
    previewSummary:
      'Building a website no longer has to begin with knowing how to code. From a nontechnical starting point, a clear idea and an understanding of how the tools connect can be enough to begin.',
    takeaway:
      'I did not need to know everything about coding to begin. I needed a clear idea of what I wanted to build and an understanding of how the tools fit together.',
    activityInvitation:
      'Browse the slides from the session, then try the challenge to take an example portfolio from a first idea to a simulated launch, using the same workflow.',
    activityLabel: 'Two-minute challenge',
    slides: launchLabSlides,
    learningPoints: [
      {
        title: 'A clear brief shapes the result.',
        summary:
          'A useful prompt specifies the audience, purpose, content, visual direction, and expected behaviour. The more of that you decide up front, the less the tool has to guess.',
        detail: [
          'The session contrasted a one-line request, such as asking for a website for a course, with a structured brief. The structured version named a role, a goal, a target audience, the pages required, a design style, the key features, and the output expected.',
          'A strong brief is still a starting point rather than a guarantee. What comes back needs to be reviewed, tested, and refined.',
        ],
      },
      {
        title: 'The tools play different roles.',
        summary:
          'Design and coding tools help create the experience; GitHub stores and tracks the source; a hosting service makes it accessible online.',
        detail: [
          'In the workflow presented, Claude Design shapes the visual direction, Claude Code turns it into working files, GitHub keeps the source and its history in a repository, and Vercel builds and hosts the website from that repository. Lovable and tiiny.host were also discussed as other routes.',
          'One distinction I want to remember: pushing code to GitHub does not publish a website by itself. A website goes live when a hosting service is connected to the repository and configured to deploy it.',
          'These products can do more than this one workflow, and the interfaces shown in the session may change over time.',
        ],
      },
      {
        title: 'Features should follow the need.',
        summary:
          'A public learning journal does not automatically need accounts or a database. User identity, saved information across devices, and other persistent features introduce additional requirements.',
        detail: [
          'The session explained that a simple website does not remember its visitors and can only show what is in its own files. Signing up, logging in, and keeping information across devices need a backend service; Supabase was presented as one option for authentication and a database.',
          'Smaller needs can have smaller solutions. The challenge on this page remembers your progress in this browser only, with no account. That information stays on this device and can be cleared at any time.',
          'Authentication is a separate decision, worth making when a website genuinely needs to know who its visitors are.',
        ],
      },
    ],
    reflection: [
      'Coming from a nontechnical background, I had assumed that building a website meant knowing how to code before I could begin. What surprised me was how much Claude could help with, from shaping an idea to creating the website itself.',
      'The session made the process feel more approachable. I still had to think carefully about what I wanted to create, but I could see a way to begin. Beyond the Talk is my first application of that learning.',
    ],
    sourceNotes: [
      'Source presentation: "VIBE COding_9 Oct_ESSEC x LaunchLab Presentation(4).pdf" (31 slides).',
      'Lecture date of 9 October 2026 supplied by Shaswati Das.',
      'The slides credit the speakers only by first name on the closing slide ("Yibo", "Nirvan", "Rishabh"). Full names supplied by Shaswati Das. No roles or biographies are given, so none are shown.',
      'Original photographs are kept in assets-source/. The photograph of Nirvan Anand was supplied by Shaswati Das.',
      'Slides 1 to 29 are published. Slide 30 (a feedback form QR code) and slide 31 (QR codes to the speakers\' personal contacts) are left out of both the viewer and the PDF download. Check with LaunchLab before publishing the deck publicly.',
    ],
    activity: { type: 'idea-to-launch', config: launchLabActivity },
  },
  {
    id: 'ai-marketing-team',
    order: 2,
    navLabel: 'YP Academy',
    title: 'Building an AI marketing team',
    collectionContext: 'YP Academy · Agentic marketing with Claude',
    topicLabel: 'A lite agentic workflow with Claude - from Yellow Pages and YP Academy',
    coverImage: '/images/cover-ai-marketing.jpg',
    date: '2026-10-30',
    speakerContext: 'YP Academy',
    speakers: [
      {
        name: 'Nick Goh',
        image: '/images/nick-goh.jpg',
        initials: 'NG',
        imagePosition: '50% 30%',
        linkedin: 'https://www.linkedin.com/in/thedigitalkaypoh/',
      },
    ],
    summary: {
      heading: 'The session in brief',
      headingAccent: 'in brief',
      intro:
        'Mr. Nick rebuilt a real marketing team as a chain of specialised Claude agents - each a Skill with one job, one input, and one output.',
      parts: [
        {
          title: 'The planning team.',
          text: 'A Brief Writer drafts the brief from the Project’s context. A Brief Validator critiques it in a fresh chat - objective, audience, message, metric. A Strategist then digests the validated brief and shapes the Big Idea. The planning ends with a brief you can trust and a one-page idea.',
        },
        {
          title: 'The production team.',
          text: 'A Designer / Art Director turns the Big Idea into key visuals, animated in Higgsfield. A Copywriter builds the messaging hierarchy - one Big Idea, then copy adapted for each platform. A Reviewer checks every piece against the brand voice before it ships.',
        },
        {
          title: 'What makes it a workflow.',
          text: 'The six roles connect in a handoff chain, with a human approving and saving to the Project - the knowledge base - so context compounds. An email trigger and a schedule start the run, SOMIN reads social signals, and a Creative Score grades the output.',
        },
      ],
      calloutLabel: 'The idea that stuck',
      closing:
        'Context in Claude is the knowledge base - keep feeding the Project, and the workflow holds together.',
    },
    previewSummary:
      'A real marketing team, rebuilt as a chain of specialised Claude agents - each a Skill with one job, one input, and one output, handing its work to the next.',
    takeaway: 'It starts with one big idea - then writes the copy for every platform.',
    activityInvitation:
      'That single move - strategy first, then a hierarchy of messages fanning out by channel - is what made the whole “team” click for me.',
    activityCta: 'Review the six roles',
    activityLabel: 'Flip-card deck',
    slides: nickGohSlides,
    learningPoints: [
      {
        title: 'Skills turn prompts into a team.',
        summary:
          'In Claude, Skills make each role repeatable, and you keep feeding the Project - the knowledge base - so the workflow holds together instead of starting over each chat.',
        detail: [
          'Each role is a Skill with one job, one input, and one output. Chaining them means the output of one becomes the input of the next, rather than re-explaining everything in a single long conversation.',
          'The Project carries the shared context - the brand, the audience, the past decisions - so the team behaves consistently across runs.',
        ],
      },
      {
        title: 'Strategy comes before copy.',
        summary:
          'The messaging hierarchy works like a copywriter, but only after research and strategy set the context. It begins with one Big Idea, then writes the version each platform needs.',
        detail: [
          'The planning team - Brief Writer, Validator, Strategist - exists to make sure the Big Idea is sound before any words or visuals are produced.',
          'Only then does the Copywriter adapt that one idea into channel-by-channel messaging, so every platform says the same thing in its own voice.',
        ],
      },
      {
        title: 'The workflow reaches past the chat.',
        summary:
          'Key visuals animated in Higgsfield, social signals from SOMIN, a Creative Score to grade the work, and stitching tools like Copilot Studio, n8n or relevance.ai - connect them and a conversation starts to behave like an agent.',
        detail: [
          'An email trigger and a schedule can start a run on their own; SOMIN reads social signals; a Creative Score grades the output against a rubric.',
          'Orchestration tools tie the steps together, so the system runs more like an agent than a single chat window.',
        ],
      },
    ],
    reflection: [
      'Coming in, I thought of AI as one clever assistant I had to prompt well. What stayed with me was seeing it as a team instead - a chain of small, specialised roles, each with one job and a clean handoff, with me approving and the Project holding the memory.',
      'The parts I want to try next are the ones in my notes: adding my own Skills, keeping a Claude Project as a knowledge base, and connecting tools like Higgsfield and a creative-score step so the whole thing runs more like an agent than a single chat.',
    ],
    sourceNotes: [
      'Source presentation: "YP_ESSEC_MMD_Buildin_an_AI_Marketing_Team_30_OCT.pdf" (55 slides). The PDF metadata and filename indicate 30 October 2026.',
      'Speaker details (roles, background, LinkedIn) supplied by Shaswati Das and the session materials.',
      'The downloadable PDF is a size-optimised rebuild of the original slides (4.8 MB, from ~41 MB).',
      'Slide titles are taken from the slide text where the deck carried machine-readable text; image-only slides are labelled by number.',
    ],
    activity: { type: 'flashcards', config: nickGohFlashcards },
  },
  {
    id: 'linkedin-influence',
    order: 3,
    navLabel: 'LinkedIn',
    title: 'Connect and influence through LinkedIn',
    collectionContext: 'LinkedIn Marketing Solutions · Audience and brand strategy',
    topicLabel: 'Connect & Influence through LinkedIn: designing an audience strategy and a brand strategy for the age of AI search',
    coverImage: null,
    date: '2026-11-13',
    speakerContext: 'LinkedIn Marketing Solutions',
    speakers: [
      {
        name: 'Cindy Leong',
        image: '/images/cindy-leong.jpg',
        initials: 'CL',
        imagePosition: '50% 30%',
        linkedin: 'https://www.linkedin.com/in/cindy-leong/',
        role: 'Head of Scaled Agency Growth, APAC',
      },
    ],
    summary: {
      heading: 'The session in brief',
      headingAccent: 'in brief',
      intro:
        'Cindy Leong showed how LinkedIn helps a brand connect with the people who decide, and how to be found when buyers now ask AI for answers.',
      parts: [
        {
          title: 'The LinkedIn ecosystem.',
          text: 'LinkedIn has 1.3 billion members and 71 million company pages. People use it to hire, learn, market and sell, and it sits where their personal and professional lives meet.',
        },
        {
          title: 'Design your audience strategy.',
          text: 'B2B buying journeys are complex: 10.1 months on average, with 6 people in the buying group of a small business and 20 or more in an enterprise. Only about 5 percent of buyers are ready to buy today (the 95:5 rule), and buyers tend to choose brands they already know from day one. Vendors are 20 times more likely to be bought when the whole buying group knows them. Most B2B buyers are now Millennials or Gen Z, who expect ungated content, video and AI transparency.',
        },
        {
          title: 'Design your brand for AI.',
          text: 'B2B buyers increasingly ask AI tools for answers, and LinkedIn is the second most cited domain across the major AI search platforms. AI looks for experience, expertise, authority and trust. Short posts are for people; long articles with data are for AI tools. The advice: own the questions buyers ask, activate credible experts, turn winning topics into a repeatable system, and post educational content 2 to 3 times a week.',
        },
      ],
      calloutLabel: 'The idea that stuck',
      closing: 'If AI cannot find you, it cannot recommend you. Be useful, be credible, and answer the questions buyers are asking.',
    },
    previewSummary:
      'How LinkedIn connects brands with decision makers, and how to be the trusted voice that buyers and AI tools find first.',
    takeaway: 'If AI cannot find you, it cannot recommend you.',
    activityInvitation: 'Light three lanterns in the harbour: sort the content, match the numbers and choose the best moves.',
    activityCta: 'Play The Day One Harbour',
    activityLabel: 'Three-station game',
    learningPoints: [
      {
        title: 'LinkedIn is where professional and personal lives meet.',
        summary:
          'With 1.3 billion members and 71 million company pages, people use LinkedIn to hire, learn, market and sell. Its platform trust score is above 99 percent.',
        detail: [
          'APAC alone has more than 427 million members, and India is the largest market at 210 million.',
          'LinkedIn creates unique customer segments that help brands enhance their own data.',
        ],
      },
      {
        title: 'Be known before the buyer starts looking.',
        summary:
          'B2B buyers often have a Day One list of brands in mind and buy from it. Vendors known by the whole buying group are 20 times more likely to be bought than those recommended only by experts.',
        detail: [
          'The average B2B buying journey is 10.1 months. Buying groups are large: about 6 people in a small business and 20 or more in an enterprise, from different functions.',
          'The 95:5 rule: only about 5 percent of buyers are willing to buy today, so the work is to be remembered by the other 95 percent.',
        ],
      },
      {
        title: 'Digital natives expect a frictionless experience.',
        summary:
          'Most B2B buyers are Millennials or Gen Z, and the average age of a buyer group is 39.6 years. To reach them, offer ungated content, video and AI transparency.',
        detail: [
          'The session also noted that 75 percent of LinkedIn members share life moments and how they plan to reach them, which brands can learn from.',
          'Investors across the wealth spectrum are active on LinkedIn. To understand an individual, you can look at their company and job role.',
        ],
      },
      {
        title: 'AI visibility is the new strategic advantage.',
        summary:
          'LinkedIn is the second most cited domain across the major AI search platforms. AI looks for experience, expertise, authority and trust when it recognises your content.',
        detail: [
          'Posts are for humans (short form). Articles are for AI tools (long form with data).',
          'Best practice: own high-intent buyer questions, activate credible experts on those topics, and turn winning topics into a repeatable system. Educational content is your crown jewel, so post 2 to 3 times a week and start by reposting articles and adding comments.',
        ],
      },
    ],
    reflection: [
      'These are my notes from the session, kept close to what was said. Cindy Leong\'s talk had three parts: the LinkedIn ecosystem, designing your audience strategy, and designing your brand.',
      'The points I wrote down most carefully were the Day One list, the 95:5 rule, and that AI visibility is the new strategic advantage. Her pointer to the LinkedIn Marketing Academy is where to go next.',
    ],
    sourceNotes: [
      'Source presentation: "LinkedIn_AI Building Campaigns_13 Nov.pdf" (63 slides), titled "Connect & Influence Through LinkedIn". The session date of 13 November 2026 was supplied by Shaswati Das.',
      'Speaker name, role and organisation are taken from slide 1 of the deck. The portrait was supplied by Shaswati Das. No further biography is shown because none was supplied; the LinkedIn link is the one supplied.',
      'Figures are quoted from the slides as presented (including the slide sources). Slide footers mark the deck "Proprietary and confidential"; Shaswati Das confirmed permission to use the deck in full, so the slides and PDF are published here.',
      'The notes in "My notes" and the learnings come from Shaswati\'s handwritten notes and the slide text.',
    ],
    slides: linkedInSlides,
    activity: { type: 'quiz', config: linkedInQuiz },
  },
  {
    id: 'cape-asean',
    order: 4,
    navLabel: 'Cape',
    title: 'Careers and campaigns for 2027',
    collectionContext: 'Cape · Careers in Asia and creative at scale',
    topicLabel: 'What we are seeing in 2026 and what is coming in 2027: building a career in Asia, and scaling creative work',
    coverImage: null,
    date: '2026-11-20',
    speakerContext: 'Cape',
    speakers: [
      {
        name: 'Vitaliy Nechaev',
        image: '/images/vitaliy-nechaev.jpg',
        initials: 'VN',
        imagePosition: '50% 25%',
        linkedin: 'https://www.linkedin.com/in/vitaliyvostokvr/',
        role: 'Head of ASEAN, Cape',
      },
    ],
    summary: {
      heading: 'The session in brief',
      headingAccent: 'in brief',
      intro:
        'Vitaliy Nechaev, Head of ASEAN at Cape, spoke about two things: how to build a career in Asia, and how Cape helps teams scale their creative work.',
      parts: [
        {
          title: 'A career is a run of moves.',
          text: 'His slides said it plainly: new market rules arrive every 10 years, and 5 years can mean 5 jobs and 5 times the salary. He showed what it takes to stay in Singapore, with the table on his slide giving the monthly salary needed at age 25 as 7,010 SGD for 10 points and 11,014 SGD for 20 points. His point was that when you are young, you need to be in Asia.',
        },
        {
          title: 'Build where the crowd is not.',
          text: 'He asked what happens if you start your own business, and mapped one deal: first contact in June 2027, a 100,000$ purchase order in January 2028, an invoice in March 2028 and the money in June 2028. His advice was to go where competition is thin, not where the crowd already is, and to remember that your network is the only asset that follows you from job to job.',
        },
        {
          title: 'Great ideas need scale.',
          text: 'The second half introduced Cape: one platform to plan a campaign, create interactive templates, hyper-personalise an offer, publish to Meta, TikTok, Google and Twitter X, and monitor results with A/B testing. His slides claim 70 percent less manual work in ad production and a 30 percent improvement in ad performance through stronger creative focus.',
        },
      ],
      calloutLabel: 'The idea that stuck',
      closing: 'Great ideas need scale to succeed. Go where competition is thin, and keep your network close.',
    },
    previewSummary:
      'How to build a career in Asia, why to go where competition is thin, and how one platform helps teams scale their creative work.',
    takeaway: 'Great ideas need scale to succeed.',
    activityInvitation: 'Light three lamps in the studio: put the steps in order, match the numbers and choose the best moves.',
    activityCta: 'Play The Scale-Up Studio',
    activityLabel: 'Three-station game',
    learningPoints: [
      {
        title: 'Careers move faster than they used to.',
        summary:
          'New market rules arrive every 10 years, and 5 years can mean 5 jobs and 5 times the salary. A career is better seen as a run of moves than one long climb.',
        detail: [
          'The slide showed two logos with growing dollar signs to make the point about salary over five years.',
          'A later slide set a projection of 1.0 mln$ against a real number of 11.5 mln$, next to the book Never Eat Alone.',
        ],
      },
      {
        title: 'When you are young, be in Asia.',
        summary:
          'The slides asked what your chances are to stay in Singapore. The table gives the monthly salary needed at age 25 in professional services as 7,010 SGD for 10 points and 11,014 SGD for 20 points.',
        detail: [
          'The same message, "When you are young, you need to be in Asia", appeared over pictures of Asian cities.',
        ],
      },
      {
        title: 'Go where competition is thin.',
        summary:
          'Not where the crowd already is. For someone starting their own business, he mapped one deal: first contact in June 2027, a 100,000$ purchase order in January 2028, an invoice in March 2028 and the money in June 2028.',
        detail: ['That is about a year from first contact to money received, which sets realistic expectations for a first deal.'],
      },
      {
        title: 'Your network is the asset that comes with you.',
        summary:
          'It is the only asset that follows you from job to job. His slides asked how many coffee meetings, how many dinners and how many flights it takes, and pointed to the book Never Eat Alone: one relationship at a time.',
        detail: [],
      },
      {
        title: 'Great ideas need scale.',
        summary:
          'Cape puts a campaign on one platform: plan it, create interactive templates, hyper-personalise the offer, publish everywhere and monitor the results with A/B testing.',
        detail: [
          'The slides claim 70 percent less manual work in ad production and a 30 percent improvement in ad performance through stronger creative focus.',
          'Feed-powered creative keeps ads current as live data changes, and creative versioning tailors offers, refreshes product details, adapts brand themes and localises for any market.',
        ],
      },
    ],
    reflection: [
      'These are my notes from the talk, kept close to what was on the slides. The line I keep coming back to is "Great ideas need scale to succeed." The first half was about scaling a career and the second half about scaling creative work, and the two read to me as one idea.',
      'On careers, I want to remember that the market changes its rules every 10 years, so a career is more likely a run of moves than one long climb. Being in Asia while young, and going where competition is thin, were the two moves he stressed.',
      'On relationships, his slides asked how many coffee meetings, dinners and flights, and pointed to Never Eat Alone. My takeaway is that a network is built in person, one relationship at a time, and it is the one asset that comes with me to the next job.',
      'On the Cape side, what stands out is the flow from planning to monitoring in one place, and the idea that automating repetitive production frees time for creative quality.',
    ],
    sourceNotes: [
      'Source presentation: "Cape_ESSEC MMD.pdf" (30 slides), titled "What we\'re seeing in 2026 and what is coming in 2027". Several slides carry the label "ESSEC 2026 Speech".',
      'Speaker name and role (Head of ASEAN, Cape) are from slide 1. The portrait and LinkedIn link were supplied by Shaswati Das. No further biography is shown.',
      'The lecture took place on 20 November 2026, as supplied by Shaswati Das.',
      'Shaswati Das had no notes of their own for this session, so the takeaways and "My notes" were drafted from the slides alone, in the first person, and every point comes from the slide text. Many slides are pictures with little text; only what the text says is used.',
    ],
    slides: capeSlides,
  },
];

export const sortedSessions = [...sessions].sort((a, b) => a.order - b.order);

export function findSession(id: string): Session | undefined {
  return sessions.find((session) => session.id === id);
}

export function sessionNumber(session: Session): string {
  return String(session.order).padStart(2, '0');
}
