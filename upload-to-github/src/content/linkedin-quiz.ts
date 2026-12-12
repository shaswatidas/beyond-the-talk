import type { QuizConfig } from '../activities/quiz/config';

/** Six questions from Cindy Leong's session. Every answer comes from her slides and the session notes. */
export const linkedInQuiz: QuizConfig = {
  questions: [
    {
      id: 'journey',
      topic: 'B2B buying journeys',
      ask: 'On average, how long is a B2B buying journey?',
      answers: ['10.1 months', '3 weeks', '4 months', '2 years'],
      why: 'B2B buying journeys are complex. The average one lasts 10.1 months.',
    },
    {
      id: 'group',
      topic: 'B2B buying groups',
      ask: 'How many people are usually in the buying group at a large company?',
      answers: ['20 or more', '2', '6', '3'],
      why: 'Buying groups are large: about 6 people in a small business and 20 or more in an enterprise.',
    },
    {
      id: 'known',
      topic: 'The Day One list',
      ask: 'A vendor known by the whole buying group, compared with one recommended only by experts, is how much more likely to be bought?',
      answers: ['20 times', '2 times', '5 times', '10 percent'],
      why: 'Vendors are 20 times more likely to be bought when the whole buying group knows them, not just the experts.',
    },
    {
      id: 'natives',
      topic: 'Digital natives',
      ask: 'What do digital natives, such as Gen Z buyers, expect from a buying experience?',
      answers: ['Ungated content, video and AI transparency', 'Gated reports, long forms and phone calls', 'Cold calls, brochures and events', 'Discounts, gifts and free trials'],
      why: 'Digital natives expect a frictionless buying experience: ungated content, video and AI transparency.',
    },
    {
      id: 'format',
      topic: 'Designing your brand for AI',
      ask: 'On LinkedIn, which content is written mainly for AI tools (LLMs) to read?',
      answers: ['Long articles with data', 'Short posts', 'Likes and reactions', 'Profile photos'],
      why: 'Posts are for humans (short form). Articles are for LLMs (long form with data).',
    },
    {
      id: 'rhythm',
      topic: 'Best practices',
      ask: 'How often should you post educational content on LinkedIn?',
      answers: ['2 to 3 times a week', 'Once a year', 'Every hour', 'Only when you launch something'],
      why: 'Educational content is your crown jewel. Post 2 to 3 times a week, and start by reposting articles and adding comments.',
    },
  ],
};
