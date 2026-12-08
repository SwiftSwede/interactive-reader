// Core data types for the Interactive Reader App
// Based on PRD Section 4: Data Structure
// These types define the shape of every entity in the system.

// ── Story (Postgres table: stories) ────────────────────────
// Public URL is /lesson/[slug]. There is no lessons table. This type is the
// catalog row for cuentos, dialogues, Movie Talk, songs, and Traducción.
// Writing and exams are separate tables. See docs/PRD.md Section 4 Catalog map.

export type StoryLevel = "beginner" | "pre-intermediate" | "intermediate";

// Dialogues, Movie Talks, and songs share the reader schema. Kind drives
// display only: ContentTag.content_type stays "story" for all of them.
export type StoryKind =
  | "story"
  | "dialogue"
  | "movie_talk"
  | "song"
  | "video_summary"
  | "audio_course";

export interface Story {
  id: string;
  title: string;
  slug: string;
  level: StoryLevel;
  kind: StoryKind;
  cefr: string; // e.g. "A2/B1"
  bodyText: string; // plain text of the story
  bodyHtml: string; // story with word spans, generated from annotation
  wordCount: number;
  isFree: boolean; // true for the one free demo story
  youtubeUrl: string | null;
  lyricBlanks: LyricBlank[];
  artistBio: string | null;
  songMeaning: string | null;
  lyricsIpa: unknown;
  lineTimestamps: unknown;
  spanishSummary: string | null;
  synopsis: string | null;
  warmupQuestion: string | null;
  freeWriteMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface MovieTalkScene {
  id: string;
  storyId: string;
  sceneNumber: number;
  youtubeUrl: string | null;
  startSeconds: number | null;
  endSeconds: number | null;
  questionStartPosition: number | null;
  questionEndPosition: number | null;
}

export interface LyricBlank {
  id: number;
  prompt: string;
  answer: string;
}

export interface SongLyricAttempt {
  id: string;
  courseSessionId: string;
  userId: string;
  storyId: string;
  blankId: number;
  typedText: string | null;
  isCorrect: boolean | null;
  submittedAt: string | null;
  updatedAt: string;
}

// ── Word ───────────────────────────────────────────────────

export interface Word {
  id: string;
  storyId: string;
  position: number; // word order within the story
  text: string; // the English word as it appears
  lemma: string; // base form, e.g. "went" → "go"
  spanishTranslation: string; // best translation in context
  phoneticTranscription: string; // IPA, e.g. "/ðə/"
  partOfSpeech: string;
  audioUrl: string; // path to MP3, /audio/words/[id].mp3
  expressionId: string | null; // if part of a multi-word expression
  isTransparent: boolean; // word doesn't need translation (cognates, etc.)
  source: "body" | "bio";
}

// ── Expression (multi-word units) ──────────────────────────

export interface Expression {
  id: string;
  storyId: string;
  text: string; // full expression, e.g. "pull the wool over my eyes"
  spanishTranslation: string;
  explanation: string; // what it means, why it's used
  wordIds: string[]; // ordered list of Word IDs that form this expression
}

// ── Story Audio ─────────────────────────────────────────────

export interface StoryAudio {
  id: string;
  storyId: string;
  audioUrl: string; // path to full-story MP3
  voice: "kyle" | "edge-tts" | "openai-tts";
  durationSeconds: number;
}

// ── Comprehension Questions ────────────────────────────────

export type QuestionLevel = "factual" | "inferential";

export interface ComprehensionQuestion {
  id: string;
  storyId: string;
  position: number; // question order
  question: string;
  answer: string | null; // included for pre-int self-study; null for intermediate
  level: QuestionLevel;
}

// ── Personal Questions ─────────────────────────────────────

export interface PersonalQuestion {
  id: string;
  storyId: string;
  position: number;
  question: string;
}

// ── Pronunciation Drill ────────────────────────────────────

export type DrillFocusType = "sounds" | "ed-s-rules" | "emphasized-syllable";

export interface PronunciationWordNote {
  word: string;
  note: string;
}

export interface PronunciationDrill {
  id: string;
  storyId: string;
  symbolLegend: string | null; // the ö/ü/ä block, or null if using a different focus
  focusType: DrillFocusType;
  focusContent: string; // the specific drill content for this story
  practicaCoralStandard: string; // sentence in standard spelling
  practicaCoralPhonetic: string; // Kyle's respelling, for source files
  practicaCoralIpa: string; // student-facing IPA
  wordNotes: PronunciationWordNote[];
  coralAudioUrl: string;
  coralExplanation: string | null; // Kyle's teaching notes for the Práctica Coral sentence
}

// ── Sound Video (pronunciation teaching videos) ───────────

export interface SoundVideo {
  symbol: string; // Kyle's nickname for teaching materials: "ör", "ö", "ü"
  ipa: string; // app lookup key, e.g. "ɝ"
  ipaAliases: string[]; // extra IPA forms that open the same video
  name: string; // "Dog RRRRRRR", "Short U", "Angry Monkey"
  bunnyVideoId: string; // Bunny Stream video ID; empty until uploaded
  durationSeconds: number; // 120-240 range
  description: string; // short explanation of the sound
  examples: string[]; // example words: "fur", "learn", "sir"
  course: string; // which pronunciation course this video is from
}

export interface ChoralPracticeCompletion {
  id: string;
  userId: string;
  storyId: string;
  roundsCompleted: number;
  completedAt: string;
}

// ── Profile (PRD User entity) ──────────────────────────────

export type UserRole = "student-classroom" | "student-consumer" | "teacher";
export type SubscriptionStatus = "active" | "cancelled" | "paused" | "none";
export type CourseLevel = "beginner" | "pre-intermediate" | "intermediate";
export type CourseFormat = "group" | "self_paced";
export type LibraryLevel =
  | "beginner"
  | "pre-intermediate"
  | "intermediate"
  | "pronunciation";
export type ProductKind = "library" | "course" | "bundle";
export type SessionType =
  | "story"
  | "writing"
  | "exam"
  | "video_summary"
  | "presentation"
  | "conversation"
  | "pronunciation"
  | "dialogue"
  | "movie_talk"
  | "song"
  | "flex";

export type WordFlagType = "bold" | "underline";

export interface WordFlag {
  id: string;
  storyId: string;
  flagType: WordFlagType;
  flagText: string;
  occurrenceIndex: number;
  note?: string | null;
}

export interface WordFlagRequest {
  id: string;
  flagText: string;
  occurrenceIndex: number;
}

export type WordFlagging = {
  enabled: boolean;
  flags: WordFlag[];
  requests: WordFlagRequest[];
  isTeacher: boolean;
  sessionId: string | null;
  storyId: string;
  readerMode: "classroom-live" | "classroom-review" | "open";
  saveResponses?: boolean;
};

export type WritingSubmissionStatus = "draft" | "submitted" | "corrected";
export type ExamTask2Type = "paragraph_restructuring" | "sentence_correction";
export type GroupExamSubmissionStatus = "in_progress" | "submitted";
export type ExamTimerMode = "until_end_offset" | "from_start";
export type ExamClassAnswerItem = {
  accepted: string[];
  revealed: boolean;
};
export type ExamClassAnswers = Record<string, ExamClassAnswerItem>;
export type ConversationPlan = "standard" | "compact" | "open";
export type ConversationRoundState = "idle" | "running" | "stopped";

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  stripeCustomerId: string | null;
  subscriptionStatus: SubscriptionStatus;
  purchased: boolean;
  purchasedAt: string | null;
  classroomLevel: CourseLevel | null;
  classroomCohort: "main" | "extra";
  welcomeSeenAt: string | null;
  createdAt: string;
}

export interface SubscriptionPeriod {
  id: string;
  userId: string;
  stripeSubscriptionId: string;
  startedAt: string;
  endedAt: string | null;
  status: "active" | "cancelled" | "paused";
}

export interface Course {
  id: string;
  name: string;
  level: CourseLevel;
  cohort: "main" | "extra";
  teacherId: string;
  createdAt: string;
  archived: boolean;
  zoomUrl: string | null;
  theme: string | null;
}

export interface CourseEnrollment {
  id: string;
  courseId: string;
  studentId: string;
  enrolledAt: string;
  displayName: string;
}

export interface CourseSession {
  id: string;
  courseId: string;
  sessionType: SessionType;
  storyId: string | null;
  writingPromptId: string | null;
  examPromptId: string | null;
  presentationPromptId: string | null;
  presentationStep: string | null;
  lessonStepCurrent: string | null;
  lessonStepLocked: boolean;
  conversationPromptId: string | null;
  roundCurrent: number;
  roundState: ConversationRoundState;
  roundStartedAt: string | null;
  conversationPlan: ConversationPlan;
  recordingYoutubeUrl: string | null;
  sessionDate: string;
  sessionStartTime: string;
  sessionEndTime: string;
  classEndedAt: string | null;
  answersRevealed: boolean;
  songClassAnswers: Record<number, string>;
  movieTalkClassAnswers: Record<number, string>;
  examClassAnswers: ExamClassAnswers;
  examTimerMode: ExamTimerMode;
  examTimerMinutes: number;
  examScorePublishedAt: string | null;
  notes: string | null;
  sessionLinkToken: string;
  timerStartedAt: string | null;
  videoPlaying: boolean;
  videoSeconds: number;
  videoRate: number;
  createdAt: string;
}

export interface WritingPrompt {
  id: string;
  title: string;
  promptText: string;
  writingTimeMinutes: number;
  level: CourseLevel;
  structureLesson: string | null;
  rubricText: string | null;
  exampleParagraph: string | null;
  createdBy: string;
  createdAt: string;
}

export interface WritingSubmission {
  id: string;
  writingPromptId: string;
  userId: string;
  courseSessionId: string | null;
  submissionText: string;
  startedAt: string | null;
  submittedAt: string | null;
  elapsedSeconds: number | null;
  wordCount: number;
  wpm: number | null;
  status: WritingSubmissionStatus;
  createdAt: string;
}

export interface WritingCorrection {
  id: string;
  writingSubmissionId: string;
  correctedText: string;
  correctionDiff: Array<{ text: string; type: "kept" | "added" | "deleted" }>;
  inlineNotes: Array<{ word_index: number; note: string }> | null;
  goodVocabulary: number[] | null;
  correctedBy: string;
  correctedAt: string;
}

export interface ExamVocabItem {
  id: number;
  english: string;
  spanish: string | null;
}

export interface ExamFillSlot {
  spanishWord: string;
  expectedEnglish: string | null;
  acceptableVariations: string[];
  morphologicalNote: string | null;
}

export interface ExamFillSentence {
  number: number;
  sentence: string;
  slots: ExamFillSlot[];
}

export interface ExamParagraphItem {
  number: number;
  sentence: string;
  correctPosition: string;
}

export interface ExamCorrectionItem {
  number: number;
  sentence: string;
  isCorrect: boolean | null;
  correctedVersion: string | null;
}

export interface ExamTranslationItem {
  number: number;
  spanish: string;
  acceptedEnglish: string[];
  acceptableVariations: string[];
}

export type PresentationVocabItem = {
  english: string;
  spanish: string;
  exampleSentence: string | null;
};

export type PresentationQuestionType = "open" | "mc" | "tf";

export type PresentationQuestion = {
  id: number;
  question: string;
  answer: string;
  type: PresentationQuestionType;
  options?: string[];
  correctOption?: number;
};

export type PresentationSegment = {
  id: number;
  youtubeUrl: string;
  title: string | null;
  vocabulary: PresentationVocabItem[];
  comprehensionQuestions: PresentationQuestion[];
};

export interface ConversationQuestion {
  id: number;
  question: string;
}

export interface ConversationPrompt {
  id: string;
  title: string;
  level: CourseLevel;
  theme: string | null;
  questions: ConversationQuestion[];
  createdBy: string;
  createdAt: string;
}

export interface PresentationPrompt {
  id: string;
  title: string;
  level: CourseLevel;
  theme: string | null;
  warmupQuestion: string | null;
  segments: PresentationSegment[];
  createdAt: string;
}

export interface PresentationResponse {
  id: string;
  presentationPromptId: string;
  userId: string;
  courseSessionId: string | null;
  segmentId: number;
  questionId: number;
  responseText: string;
  revealedAnswer: boolean;
  revealedAt: string | null;
  submittedAt: string;
}

export interface PresentationVocabNote {
  id: string;
  courseSessionId: string;
  segmentId: number;
  vocabEnglish: string;
  noteText: string;
  createdBy: string;
  createdAt: string;
}

export interface GroupExamPrompt {
  id: string;
  title: string;
  level: CourseLevel;
  theme: string | null;
  vocabularyList: ExamVocabItem[];
  fillInTranslation: ExamFillSentence[];
  task2Type: ExamTask2Type;
  paragraphRestructuring: ExamParagraphItem[] | null;
  sentenceCorrection: ExamCorrectionItem[] | null;
  translationSentences: ExamTranslationItem[];
  timeLimitMinutes: number;
  task1Title: string | null;
  task1Instructions: string | null;
  task2Title: string | null;
  task2Instructions: string | null;
  task3Title: string | null;
  task3Instructions: string | null;
  createdBy: string;
  createdAt: string;
}

export interface ExamGroup {
  id: string;
  courseSessionId: string;
  groupLabel: string;
  writerId: string | null;
  memberIds: string[];
  createdAt: string;
}

export interface ExamTask1Answer {
  slotIndex: number;
  answer: string;
}

export interface ExamTask2LetterAnswer {
  sentenceNumber: number;
  assignedPosition: string;
}

export interface ExamTask2CorrectionAnswer {
  sentenceNumber: number;
  isCorrect: boolean;
  correctedText: string | null;
}

export interface ExamTask3Answer {
  sentenceNumber: number;
  englishTranslation: string;
}

export type VideoSummaryNoteType =
  | "vocabulary"
  | "grammar"
  | "pronunciation"
  | "cultural";

export type VideoSummaryNoteSide = "spanish" | "english";

export interface VideoSummaryParagraph {
  id: string;
  storyId: string;
  position: number;
  spanishText: string;
  englishTranslation: string | null;
  translationStartedAt: string | null;
  translationCompletedAt: string | null;
}

export interface VideoSummaryFreeWrite {
  id: string;
  storyId: string;
  userId: string | null;
  courseSessionId: string | null;
  submissionText: string;
  startedAt: string;
  submittedAt: string | null;
  elapsedSeconds: number;
  wordCount: number;
}

export interface VideoSummaryTeachingNote {
  id: string;
  storyId: string;
  courseSessionId: string;
  paragraphPosition: number;
  selectedText: string;
  note: string;
  noteType: VideoSummaryNoteType;
  textSide: VideoSummaryNoteSide;
  createdBy: string;
  createdAt: string;
}

export interface GroupExamSubmission {
  id: string;
  examPromptId: string;
  examGroupId: string | null;
  courseSessionId: string;
  userId: string;
  task1Answers: ExamTask1Answer[];
  task2Answers: ExamTask2LetterAnswer[] | ExamTask2CorrectionAnswer[];
  task3Answers: ExamTask3Answer[];
  startedAt: string;
  submittedAt: string | null;
  status: GroupExamSubmissionStatus;
  reviewRevealedAt: string | null;
  task1SubmittedAt: string | null;
  task2SubmittedAt: string | null;
  task3SubmittedAt: string | null;
  createdAt: string;
}

export interface SessionAttendance {
  id: string;
  courseSessionId: string;
  studentId: string;
  attended: boolean;
  firstOpenedAt: string | null;
}

export interface ComprehensionResponse {
  id: string;
  userId: string;
  comprehensionQuestionId: string;
  courseSessionId: string | null;
  responseText: string;
  revealedAnswer: boolean;
  revealedAt: string | null;
  submittedAt: string;
}

export interface WordLookup {
  id: string;
  userId: string;
  wordId: string;
  storyId: string;
  courseSessionId: string | null;
  lookedUpAt: string;
}

// ── SRS Card (Phase 2) ─────────────────────────────────────

export interface SRSCard {
  id: string;
  userId: string;
  wordId: string;
  interval: number; // days until next review
  easeFactor: number; // SM-2 ease, starts at 2.5
  repetitions: number; // successful reviews
  nextReviewDate: string; // ISO date string
  lastReviewedAt: string | null;
  createdAt: string;
}

// ── User Progress (Phase 2) ────────────────────────────────

export type ProgressStatus = "not-started" | "in-progress" | "completed";

export interface UserProgress {
  id: string;
  userId: string;
  storyId: string;
  status: ProgressStatus;
  comprehensionScore: number | null; // % correct
  startedAt: string | null;
  completedAt: string | null;
}

// ── User Highlight (Phase 2) ───────────────────────────────

export interface UserHighlight {
  id: string;
  userId: string;
  storyId: string;
  wordStart: number; // character position
  wordEnd: number; // character position
  color: string; // highlight color
  note: string | null; // user's personal note
  createdAt: string;
}

// ── Knowledge graph (Phase 4, slice 36) ────────────────────
// Tags describe language, not stories. The junction is polymorphic so a
// writing prompt or an exam can carry the same tag as a story.

export type TagType = "grammar" | "vocabulary" | "phonetic" | "error";

/** The catalog item that carries a tag. Phase 4 only writes "story". */
export type ContentType =
  | "story"
  | "writing_prompt"
  | "exam_prompt"
  | "presentation_prompt";

export type CoverageLevel = "introduced" | "reinforced" | "mastered";

export interface LanguageTag {
  id: string;
  tagType: TagType;
  name: string; // stable key, e.g. "present_perfect"
  displayName: string; // e.g. "Present Perfect"
  prerequisites: string[]; // grammar only; other tag types are empty
}

export interface ContentTag {
  id: string;
  contentType: ContentType;
  contentId: string; // no FK: resolved per contentType by the app layer
  tagType: TagType;
  tagId: string;
  coverageLevel: CoverageLevel;
}

/** What the recommender returns. Never a bare storyId. */
export interface ContentRef {
  contentType: ContentType;
  contentId: string;
}

// ── Topic evidence (Phase 4, slice 37) ─────────────────────

export type EvidenceStatus = "seen" | "practiced" | "needs_more_practice";

/**
 * The activity that produced a signal. A different axis from ContentType:
 * content_type is the catalog item, source_type is what the learner did.
 * Passive exposure is "reading"; tapping a word is "word_lookup".
 */
export type EvidenceSourceType =
  | "reading"
  | "word_lookup"
  | "comprehension"
  | "personal_response"
  | "dictation"
  | "pronunciation"
  | "writing"
  | "exam"
  | "teacher_observation"
  | "iplo_course";

export interface UserTopicEvidence {
  id: string;
  userId: string;
  tagType: TagType;
  tagId: string;
  status: EvidenceStatus;
  sourceType: EvidenceSourceType;
  sourceId: string | null;
  evidenceDetail: Record<string, unknown>;
  updatedAt: string;
}

// ── Practice attempts (Phase 4, slice 37) ──────────────────
// Dictation reuses the story's Práctica Coral sentence, so an attempt points
// at the pronunciation drill rather than a separate prompt catalog.

export interface DictationAttempt {
  id: string;
  userId: string;
  storyId: string;
  pronunciationDrillId: string | null;
  responseText: string;
  accuracy: number | null; // share of words matched, practice guidance only
  errorAnalysis: Record<string, unknown> | null;
  submittedAt: string;
}

/**
 * Azure output kept as practice guidance. Never an official score, never CEFR.
 */
export interface PronunciationAttempt {
  id: string;
  userId: string;
  storyId: string | null;
  pronunciationDrillId: string | null;
  referenceText: string;
  accuracyScore: number | null;
  fluencyScore: number | null;
  completenessScore: number | null;
  weakSounds: string[]; // IPA symbols that came back low
  createdAt: string;
}

export interface PersonalResponseRecord {
  id: string;
  userId: string;
  personalQuestionId: string;
  courseSessionId: string | null;
  responseText: string;
  attemptNumber: number;
  feedbackJson: Record<string, unknown> | null;
  submittedAt: string;
}