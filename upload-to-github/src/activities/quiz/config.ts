/** Content for the "quiz" activity: one plain question at a time, four answers each. */

export interface QuizQuestion {
  id: string;
  /** The question, in plain words. */
  ask: string;
  /** Where in the session this comes from, shown above the question. */
  topic: string;
  /** The right answer first; the game shuffles them. */
  answers: [string, string, string, string];
  /** One plain sentence explaining the right answer, taken from the session. */
  why: string;
}

export interface QuizConfig {
  questions: QuizQuestion[];
}
