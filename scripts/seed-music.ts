// Seed Music class songs (Story.kind = "song") with lyric blanks + YouTube URL.
// Optional Slice 63 fields: artist_bio, song_meaning, lyrics_ipa, line_timestamps.
//
//   npx tsx scripts/seed-music.ts            # seeds all songs in SONGS
//   npx tsx scripts/seed-music.ts --slug summer-of-69
//   npx tsx scripts/seed-music.ts --slug summer-of-69 --force
//
// After seeding, annotate lyrics with:
//   npx tsx scripts/annotate-story.ts --slug <slug>
//
// Word annotations (translations + IPA) are NOT inserted here. annotate-story.ts
// only rewrites words.source = 'body'. Bio words are a later pipeline.
// Comprehension/personal questions are intentionally NOT seeded.
// --force still refuses if song_lyric_attempts exist for this story.

// Exported for verification scripts (e.g. check-white-is-red.ts). Direct-run is
// guarded below so importing this module never seeds the database.

import { config } from "dotenv";
config({ path: ".env.local", override: true });

import { createAdminClient } from "../src/lib/supabase/admin";

type Song = {
  slug: string;
  title: string;
  artist: string;
  level: "pre-intermediate" | "intermediate";
  body: string; // clean lyrics, stanza breaks as blank lines
  youtubeUrl: string;
  lyricBlanks: Array<{ id: number; prompt: string; answer: string }>;
  artistBio?: string;
  songMeaning?: string;
  lyricsIpa?: Array<{ line_index: number; ipa_text: string }>;
  lineTimestamps?: Array<{
    line_index: number;
    start_seconds: number;
    end_seconds: number;
  }>;
};

// Blank conventions (from music-class-methodology wiki page):
// - ids match Kyle's deck numbering, in order of first appearance
// - repeated words reuse the same id (one prompt/answer entry per unique blank;
//   a word repeated in TWO different lines gets TWO entries with the same id)
// - answers: trim, lowercase, collapse whitespace; keep apostrophes
// - artistBio: PASTE KYLE'S DECK TEXT VERBATIM. NEVER rewrite, summarize, or
//   "improve" it. The deck is the authored source.
// - songMeaning: ALWAYS ASK KYLE for his interpretation FIRST, then paste his
//   text VERBATIM (ratified 2026-09-16). NEVER AI-draft a meaning, even a good
//   one. "Kyle's voice" applies to UI micro-copy only, not to his content.
export const SONGS: Song[] = [
  {
    slug: "summer-of-69",
    title: "Summer of '69",
    artist: "Bryan Adams",
    level: "pre-intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=9f06QZCVUHg",
    body: `I got my first real six-string
Bought it at the five-and-dime
Played it 'til my fingers bled
Was the summer of '69

Me and some guys from school
Had a band and we tried real hard
Jimmy quit, Jody got married
I should've known we'd never get far

Oh, when I look back now
That summer seemed to last forever
And if I had the choice
Yeah, I'd always wanna be there
Those were the best days of my life

Ain't no use in complainin'
When you've got a job to do
Spent my evenings down at the drive-in
And that's when I met you, yeah

Standin' on your mama's porch
You told me that you'd wait forever
Oh, and when you held my hand
I knew that it was now or never
Those were the best days of my life

Oh, yeah.
Back in the summer of '69

Man we were killin' time
We were young and restless
We needed to unwind
I guess nothin' can last forever, forever, no

And now the times are changin'
Look at everything that's come and gone
Sometimes when I play that old six-string
I think about you, wonder what went wrong
Standin' on your mama's porch
You told me that it'd last forever
Oh, and when you held my hand
I knew that it was now or never
Those were the best days of my life

Oh, yeah.
Back in the summer of '69, oh.
It was the summer of '69, oh, yeah.
Me and my baby in '69, oh.
It was the summer, the summer, the summer of '69, yeah.`,
    lyricBlanks: [
      { id: 1, prompt: "Played it 'til my fingers ____", answer: "bled" },
      { id: 2, prompt: "Jimmy ____, Jody got married", answer: "quit" },
      {
        id: 3,
        prompt: "I should've known we'd never get ___",
        answer: "far",
      },
      {
        id: 4,
        prompt: "That summer seemed to ____ forever",
        answer: "last",
      },
      {
        id: 4,
        prompt: "I guess nothin' can ____ forever, forever, no",
        answer: "last",
      },
      {
        id: 5,
        prompt: "Ain't no use in _________'",
        answer: "complainin'",
      },
      { id: 6, prompt: "And that's when I ___ you", answer: "met" },
      { id: 7, prompt: "Oh, and when you ____ my hand", answer: "held" },
      { id: 8, prompt: "We were young and ________", answer: "restless" },
      {
        id: 9,
        prompt: "Look at everything that's come and ____",
        answer: "gone",
      },
    ],
    artistBio: `Bryan Adams is a Canadian singer, songwriter, and guitarist known for his rock songs and powerful ballads. He was born on November 5, 1959, in Kingston, Ontario, and grew up in Canada and Europe because of his father’s work. Adams began his music career as a teenager and became internationally famous in the 1980s with songs such as “Run to You,” “Summer of ’69,” and “Heaven.” His 1984 album Reckless was a major success and made him one of Canada’s best-known rock musicians.

Adams continued his success in the 1990s with songs like “Everything I Do (I Do It for You),” which was written for the film Robin Hood: Prince of Thieves and became one of the biggest songs of the decade. He has won multiple Juno Awards and Grammy Awards and has also written music for films and Broadway productions. Outside music, Adams is an active photographer whose work has appeared in major magazines and exhibitions. He has also supported animal welfare and environmental causes.`,
    songMeaning: `The song is a memory. A kid buys a cheap guitar, starts a band with school friends, the band falls apart, then he meets a girl on a porch and thinks this is it.

The trick is the title. People hear 1969 and think history. Adams has said it is also a wink. For class, I treat it as looking back: you think the past was better, and you say you'd always wanna be there.

Listen for the past verbs and for "those were the best days of my life." That's the whole feeling.`,
    lyricsIpa: [
      { line_index: 0, ipa_text: "aɪ ɡɑt maɪ fɝst ɹil sɪks stɹɪŋ" },
      { line_index: 1, ipa_text: "bɑt ɪt æt ðə faɪv ən daɪm" },
      { line_index: 2, ipa_text: "pleɪd ɪt tɪl maɪ fɪŋɡɚz blɛd" },
      { line_index: 3, ipa_text: "wʌz ðə sʌmɚ əv sɪksti naɪn" },
      { line_index: 4, ipa_text: "mi ən sʌm ɡaɪz frəm skul" },
      { line_index: 5, ipa_text: "hæd ə bænd ən wi tɹaɪd ɹil hɑɹd" },
      { line_index: 6, ipa_text: "dʒɪmi kwɪt dʒoʊdi ɡɑt mæɹid" },
      { line_index: 7, ipa_text: "aɪ ʃʊdəv noʊn wid nɛvɚ ɡɛt fɑɹ" },
      { line_index: 8, ipa_text: "oʊ wɛn aɪ lʊk bæk naʊ" },
      { line_index: 9, ipa_text: "ðæt sʌmɚ simd tə læst fɚɛvɚ" },
      { line_index: 10, ipa_text: "ən ɪf aɪ hæd ðə tʃɑɪs" },
      { line_index: 11, ipa_text: "jæ aɪd ɑlweɪz wɑnə bi ðɛɹ" },
      { line_index: 12, ipa_text: "ðoʊz wɚ ðə bɛst deɪz əv maɪ laɪf" },
    ],
  },
  {
    slug: "white-is-red",
    title: "White Is Red",
    artist: "Death from Above 1979",
    level: "pre-intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=n0JEG_wf0pQ",
    body: `Frankie was a heartbreaker
I didn't know it at the start
She was only sixteen
when she went and broke my heart

And she pulled up in her dad's car wearin' white
She said she knew a place where we could hide
She didn't have her license, but she told me I could drive
So I drove all night

"Why don't you leave me?" she asked that night
I said, "I'll stay
I know the kid is mine
I'd never leave you
it isn't right
Let's stay together
until the end of time"

Oh, now the white is red
Can't get it outta my head
Oh, now the white is red

"I heard that there's a place where we can go
Across the state there's no one that we know
Or maybe rent a place where we can stay
Where what we have would go a longer way"

Then Frankie turned to me
she looked me in the eye
She said that I looked tired
she told me she could drive
I pulled up to the station
walked through the neon lights
Then she put her foot down, down, down, down

Why did you leave me alone that night?
You took off racing
the kid is mine
You left me standing
out on the yellow line
The taillight's fading
into the night

We crossed the line
We crossed the line
We crossed the line
We crossed the line

Oh, now the white is red
Can't get it outta my head
Oh, now the white is red

I don't know why she left, took off racing
I ran down, yellow line, red lights fading
She went left, double line, outta love, outta time
I covered eyes; I know she crossed the line

She crossed the line
She crossed the line
She crossed the line
She crossed the line
She crossed the line
She crossed the line
She crossed the line
She crossed the line

Oh, now the white is red
Can't get it outta my head
Oh, now the white is red`,
    lyricBlanks: [
      { id: 1, prompt: "Frankie was a _______", answer: "heartbreaker" },
      { id: 2, prompt: "She was only ____", answer: "sixteen" },
      { id: 3, prompt: "And she ____ __ in her dad's car wearin' white", answer: "pulled up" },
      { id: 3, prompt: "I ____ __ to the station", answer: "pulled up" },
      { id: 4, prompt: "She said she knew a place where we could ____", answer: "hide" },
      { id: 5, prompt: "I said, \"I'll ____", answer: "stay" },
      { id: 5, prompt: "Or maybe rent a place where we can ____", answer: "stay" },
      { id: 6, prompt: "it isn't _____", answer: "right" },
      { id: 7, prompt: "Across the _____ there's no one that we know", answer: "state" },
      { id: 8, prompt: "Then she put her ____ down, down, down, down", answer: "foot" },
      { id: 9, prompt: "You took off ______", answer: "racing" },
      { id: 9, prompt: "I don't know why she left, took off ______", answer: "racing" },
      { id: 10, prompt: "You left me  ______", answer: "standing" },
      { id: 11, prompt: "The taillight's ______", answer: "fading" },
      { id: 11, prompt: "I ran down, yellow line, red lights ______", answer: "fading" },
    ],
    // Synced 2026-09-16 with Kyle's Supabase edit (10 = standing, his renumbering;
    // the old seed had 10 = fading, now 11). Ids 3, 5, 9, 11 have TWO entries each:
    // same id, different prompts, because the repeated word appears in two
    // DIFFERENT lines; one typed value per id fills both spots.
    // Id 1 blanks the full word "heartbreaker": placement matches whole tokens only,
    // so the deck's "heart-(1)____" partial style can't be encoded.
    // PLACEMENT RULE: an entry renders only where prompt+answer reconstruct the
    // lyric line exactly. The final verse SINGS "racin'/fadin'" but the answers are
    // the clean forms, so those two body lines carry the CLEAN spelling and the sung
    // reduction lives in the IPA overlay. A shared id cannot span two differently-
    // spelled sung forms with one answer.
    artistBio: `Death from Above 1979 is a Canadian rock duo from Toronto, formed in 2001 by Jesse F. Keeler and Sebastien Grainger. Keeler plays bass and synthesizer, while Grainger plays drums and sings. Their music combines punk, hard rock, and dance music, creating a loud and energetic sound without a traditional guitar player. Their debut album, You’re a Woman, I’m a Machine, was released in 2004 and became their best-known early work and a cult classic.

The band originally called themselves Death From Above, but in 2004 they added “1979” to their name after a legal dispute with DFA Records, the New York label associated with James Murphy and LCD Soundsystem. The duo broke up in 2006 but reunited in 2011 and continued making music. They briefly returned to the name Death From Above in 2017, but brought “1979” back in 2020. Their later albums include The Physical World (2014), Outrage! Is Now (2017), and Is 4 Lovers (2021).`,
    songMeaning: `This is a bit of a sad love story, sung by Sebastian, with what appears to be a teenage pregnancy. A young man in love with a 16-year-old girl decides to run away with his sweetheart. While they are running away, for whatever reason, the young girl decides to abandon her young lover. As she's abandoning him, she gets involved in a tragic car accident, which the young man is never able to forget.`,
    lyricsIpa: [
      { line_index: 0, ipa_text: "fɹæŋki wəz ə hɑɹt bɹeɪkɚ" },
      { line_index: 1, ipa_text: "aɪ dɪdənt noʊ ɪt æt ðə stɑɹt" },
      { line_index: 2, ipa_text: "ʃi wəz oʊnli sɪkstin" },
      { line_index: 3, ipa_text: "wɛn ʃi wɛnt ən bɹoʊk maɪ hɑɹt" },
      { line_index: 4, ipa_text: "ən ʃi pʊld ʌp ɪn hɚ dædz kɑɹ wɛɹɪn waɪt" },
      { line_index: 5, ipa_text: "ʃi sɛd ʃi nu ə pleɪs wɛɹ wi kʊd haɪd" },
      { line_index: 6, ipa_text: "ʃi dɪdənt hæv hɚ laɪsəns, bət ʃi toʊld mi aɪ kʊd dɹaɪv" },
      { line_index: 7, ipa_text: "soʊ aɪ dɹoʊv ɑl naɪt" },
      { line_index: 8, ipa_text: "waɪ doʊnt ju liv mi, ʃi æskt ðæt naɪt" },
      { line_index: 9, ipa_text: "aɪ sɛd, aɪl steɪ" },
      { line_index: 10, ipa_text: "aɪ noʊ ðə kɪd ɪz maɪn" },
      { line_index: 11, ipa_text: "aɪd nɛvɚ lɛf ju" },
      { line_index: 12, ipa_text: "ɪt ɪzənt ɹaɪt" },
      { line_index: 13, ipa_text: "lɛts steɪ təɡɛðɚ" },
      { line_index: 14, ipa_text: "ʌntɪl ði ɛnd əv taɪm" },
      { line_index: 15, ipa_text: "oʊ, naʊ ðə waɪt ɪz ɹɛd" },
      { line_index: 16, ipa_text: "kænt ɡɛt ɪt aʊtə maɪ hɛd" },
      { line_index: 17, ipa_text: "oʊ, naʊ ðə waɪt ɪz ɹɛd" },
      { line_index: 18, ipa_text: "aɪ hɜɹd ðæt ðɛɹz ə pleɪs wɛɹ wi kæn ɡoʊ" },
      { line_index: 19, ipa_text: "əkɹɔs ðə steɪt ðɛɹz noʊ wʌn ðæt wi noʊ" },
      { line_index: 20, ipa_text: "ɔɹ meɪbi ɹɛnt ə pleɪs wɛɹ wi kæn steɪ" },
      { line_index: 21, ipa_text: "wɛɹ wʌt wi hæv wʊd ɡoʊ ə lɔŋɡɚ weɪ" },
      { line_index: 22, ipa_text: "ðɛn fɹæŋki tɜɹnd tə mi" },
      { line_index: 23, ipa_text: "ʃi lʊkt mi ɪn ði aɪ" },
      { line_index: 24, ipa_text: "ʃi sɛd ðæt aɪ lʊkt taɪɹd" },
      { line_index: 25, ipa_text: "ʃi toʊld mi ʃi kʊd dɹaɪv" },
      { line_index: 26, ipa_text: "aɪ pʊld ʌp tə ðə steɪʃən" },
      { line_index: 27, ipa_text: "wɔkt θɹu ðə nioʊn laɪts" },
      { line_index: 28, ipa_text: "ðɛn ʃi pʊt hɚ fʊt daʊn, daʊn, daʊn, daʊn" },
      { line_index: 29, ipa_text: "waɪ dɪd ju liv mi əloʊn ðæt naɪt" },
      { line_index: 30, ipa_text: "ju tʊk ɑf ɹeɪsɪŋ" },
      { line_index: 31, ipa_text: "ðə kɪd ɪz maɪn" },
      { line_index: 32, ipa_text: "ju lɛf mi stændɪŋ" },
      { line_index: 33, ipa_text: "aʊt ɑn ðə jɛloʊ laɪn" },
      { line_index: 34, ipa_text: "ðə teɪlaɪts feɪdɪŋ" },
      { line_index: 35, ipa_text: "ɪntə ðə naɪt" },
      { line_index: 36, ipa_text: "wi kɹɔst ðə laɪn" },
      { line_index: 37, ipa_text: "wi kɹɔst ðə laɪn" },
      { line_index: 38, ipa_text: "wi kɹɔst ðə laɪn" },
      { line_index: 39, ipa_text: "wi kɹɔst ðə laɪn" },
      { line_index: 40, ipa_text: "oʊ, naʊ ðə waɪt ɪz ɹɛd" },
      { line_index: 41, ipa_text: "kænt ɡɛt ɪt aʊtə maɪ hɛd" },
      { line_index: 42, ipa_text: "oʊ, naʊ ðə waɪt ɪz ɹɛd" },
      { line_index: 43, ipa_text: "aɪ doʊnt noʊ waɪ ʃi lɛft, tʊk ɑf ɹeɪsɪn" },
      { line_index: 44, ipa_text: "aɪ ɹæn daʊn, jɛloʊ laɪn, ɹɛd laɪts feɪdɪn" },
      { line_index: 45, ipa_text: "ʃi wɛnt lɛft, dʌbəl laɪn, aʊtə lʌv, aʊtə taɪm" },
      { line_index: 46, ipa_text: "aɪ kʌvɚd aɪz; aɪ noʊ ʃi kɹɔst ðə laɪn" },
      { line_index: 47, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 48, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 49, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 50, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 51, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 52, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 53, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 54, ipa_text: "ʃi kɹɔst ðə laɪn" },
      { line_index: 55, ipa_text: "oʊ, naʊ ðə waɪt ɪz ɹɛd" },
      { line_index: 56, ipa_text: "kænt ɡɛt ɪt aʊtə maɪ hɛd" },
      { line_index: 57, ipa_text: "oʊ, naʊ ðə waɪt ɪz ɹɛd" },
    ],
  },
  {
    slug: "why-dont-you-get-a-job",
    title: "Why Don't You Get a Job?",
    artist: "The Offspring",
    level: "intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=LH-i8IvYIcg",
    body: `My friend's got a girlfriend, man, he hates that bitch
He tells me every day
He says, "Man, I really gotta lose my chick
In the worst kind of way"

She sits on her ass, he works his hands to the bone
To give her money every payday
But she wants more dinero just to stay at home
Well, my friend, you gotta say

I won't pay, I won't pay ya, no way-ay-ay-ay
Na-na, why don't you get a job?
Say no way, say no way-ah, no way-ay-ay-ay
Na-na, why don't you get a job?

I guess all his money, well, it isn't enough
To keep the bill collectors at bay
I guess all his money, well, it isn't enough
'Cause that girl's got expensive taste

I won't pay, I won't pay ya, no way-ay-ay-ay
Na-na, why don't you get a job?
Say no way, say no way-ah, no way-ay-ay-ay
Na-na, why don't you get a job?

Well, I guess it ain't easy doing nothing at all, oh yeah
But, hey man, free rides just don't come along every day

My friend's got a boyfriend, man, she hates that dick
She tells me every day
He wants more dinero just to stay at home
Well, my friend, you gotta say

I won't pay, I won't pay ya, no way-ay-ay-ay
Na-na, why don't you get a job?
Say no way, say no way-ah, no way-ay-ay-ay
Na-na, why don't you get a job?

I won't give you no money, I always pay
Na-na, why don't you get a job?
Say no way, say no way-ah, no way-ay-ay-ay
Na-na, why don't you get a job?`,
    // Blanks transcribed from the deck's own numbering (1)-(8), Sept 2026 deck.
    // - (4) "gotta" appears in TWO verses, but the two lines are IDENTICAL
    //   ("Well, my friend, you gotta say" x2), so ONE entry places at both —
    //   the checker's legitimate multi-line case (like Summer of '69 porch).
    // - (3) is 3 words, (5) is 2 words: one entry, multi-slot.
    // - Body carries CLEAN spellings (deck sings the same forms here — no
    //   sung-vs-clean split like White Is Red's final verse).
    // - Curly deck quotes/apostrophes straightened to match prompt matching
    //   (normalizeForMatch does not fold ' vs ').
    lyricBlanks: [
      {
        id: 1,
        prompt: "My friend's got a girlfriend, man, he hates that _____",
        answer: "bitch",
      },
      {
        id: 2,
        prompt: 'He says, "Man, I really gotta ____ my chick',
        answer: "lose",
      },
      {
        id: 3,
        prompt: "She sits on her ass, he works his hands __ ___ ____",
        answer: "to the bone",
      },
      {
        id: 4,
        prompt: "Well, my friend, you _____ say",
        answer: "gotta",
      },
      {
        id: 5,
        prompt: "To keep the bill collectors __ ___",
        answer: "at bay",
      },
      {
        id: 6,
        prompt: "'Cause that girl's got expensive _____",
        answer: "taste",
      },
      {
        id: 7,
        prompt:
          "But, hey man, free _____ just don't come along every day",
        answer: "rides",
      },
      {
        id: 8,
        prompt: "My friend's got a boyfriend, man, she hates that ____",
        answer: "dick",
      },
    ],
    // VERBATIM from the deck bio slide. Never rewrite.
    artistBio: `The Offspring is an American punk rock band formed in Garden Grove, California, in 1984 by guitarist Dexter Holland and bassist Greg K. The band became part of the Southern California punk scene and gained a larger audience with their third album, Smash, released in 1994. The album became one of the best-selling independent-label albums ever and included songs such as “Come Out and Play” and “Self Esteem.”

The Offspring became one of the most successful punk bands of the 1990s, combining fast guitar-driven music with catchy melodies and humorous lyrics. They continued their success with albums such as Ixnay on the Hombre (1997) and Americana (1998), which featured hits including “Pretty Fly (For a White Guy)” and “The Kids Aren’t Alright.” The band has continued recording and touring, with Holland remaining its lead singer and a central member throughout its history.`,
    // songMeaning intentionally ABSENT — ratification 2026-09-16: Kyle dictates
    // his interpretation first; it gets pasted verbatim. Never AI-draft.
    lyricsIpa: [
      { line_index: 0, ipa_text: "maɪ fɹɛndz ɡɑt ə ɡɝlfɹɛnd, mæn, hi heɪts ðæt bɪtʃ" },
      { line_index: 1, ipa_text: "hi tɛlz mi ɛvɹi deɪ" },
      { line_index: 2, ipa_text: "hi sɛz, mæn, aɪ ɹiəli ɡɑtə luz maɪ tʃɪk" },
      { line_index: 3, ipa_text: "ɪn ðə wɝst kaɪnd əv weɪ" },
      { line_index: 4, ipa_text: "ʃi sɪts ɑn hɚ æs, hi wɝks ɪz hændz tə ðə boʊn" },
      { line_index: 5, ipa_text: "tə ɡɪv hɚ mʌni ɛvɹi peɪdeɪ" },
      { line_index: 6, ipa_text: "bət ʃi wɑnts mɔɹ dɪneɹoʊ dʒəst tə steɪ æt hoʊm" },
      { line_index: 7, ipa_text: "wɛl, maɪ fɹɛnd, ju ɡɑtə seɪ" },
      { line_index: 8, ipa_text: "aɪ woʊnt peɪ, aɪ woʊnt peɪ jə, noʊ weɪ eɪ eɪ eɪ" },
      { line_index: 9, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
      { line_index: 10, ipa_text: "seɪ noʊ weɪ, seɪ noʊ weɪ ɑ, noʊ weɪ eɪ eɪ eɪ" },
      { line_index: 11, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
      { line_index: 12, ipa_text: "aɪ ɡɛs ɔl ɪz mʌni, wɛl, ɪt ɪzənt ɪnʌf" },
      { line_index: 13, ipa_text: "tə kip ðə bɪl kəlɛktɚz æt beɪ" },
      { line_index: 14, ipa_text: "aɪ ɡɛs ɔl ɪz mʌni, wɛl, ɪt ɪzənt ɪnʌf" },
      { line_index: 15, ipa_text: "kəz ðæt ɡɝlz ɡɑt ɪkspɛnsɪv teɪst" },
      { line_index: 16, ipa_text: "aɪ woʊnt peɪ, aɪ woʊnt peɪ jə, noʊ weɪ eɪ eɪ eɪ" },
      { line_index: 17, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
      { line_index: 18, ipa_text: "seɪ noʊ weɪ, seɪ noʊ weɪ ɑ, noʊ weɪ eɪ eɪ eɪ" },
      { line_index: 19, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
      { line_index: 20, ipa_text: "wɛl, aɪ ɡɛs ɪt eɪnt izi duɪŋ nʌθɪŋ æt ɔl, oʊ jɛ" },
      { line_index: 21, ipa_text: "bət, heɪ mæn, fɹi ɹaɪdz dʒəst doʊnt kʌm əlɔŋ ɛvɹi deɪ" },
      { line_index: 22, ipa_text: "maɪ fɹɛndz ɡɑt ə bɔɪfɹɛnd, mæn, ʃi heɪts ðæt dɪk" },
      { line_index: 23, ipa_text: "ʃi tɛlz mi ɛvɹi deɪ" },
      { line_index: 24, ipa_text: "hi wɑnts mɔɹ dɪneɹoʊ dʒəst tə steɪ æt hoʊm" },
      { line_index: 25, ipa_text: "wɛl, maɪ fɹɛnd, ju ɡɑtə seɪ" },
      { line_index: 26, ipa_text: "aɪ woʊnt peɪ, aɪ woʊnt peɪ jə, noʊ weɪ eɪ eɪ eɪ" },
      { line_index: 27, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
      { line_index: 28, ipa_text: "seɪ noʊ weɪ, seɪ noʊ weɪ ɑ, noʊ weɪ eɪ eɪ eɪ" },
      { line_index: 29, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
      { line_index: 30, ipa_text: "aɪ woʊnt ɡɪv ju noʊ mʌni, aɪ ɔlweɪz peɪ" },
      { line_index: 31, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
      { line_index: 32, ipa_text: "seɪ noʊ weɪ, seɪ noʊ weɪ ɑ, noʊ weɪ eɪ eɪ eɪ" },
      { line_index: 33, ipa_text: "næ næ, waɪ doʊnt ju ɡɛt ə dʒɑb" },
    ],
  },
  {
    slug: "monster-mash",
    title: "Monster Mash",
    artist: "Bobby Pickett",
    level: "pre-intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=vNuVifA7DSU",
    body: `I was working in the lab, late one night
When my eyes beheld an eerie sight
For my monster from his slab, began to rise
And suddenly to my surprise

He did the monster mash
(The monster mash) It was a graveyard smash
(He did the mash) It caught on in a flash
(He did the mash) He did the monster mash

From my laboratory in the castle east
To the master bedroom where the vampires feast
The ghouls all came from their humble abodes
To get a jolt from my electrodes

They did the monster mash
(The monster mash) It was a graveyard smash
(They did the mash) It caught on in a flash
(They did the mash) They did the monster mash

The zombies were having fun (tennis shoe, wa hoo)
The party had just begun (tennis shoe, wa hoo)
The guests included Wolfman, Dracula and his son
The scene was rockin', all were digging the sounds
Igor on chains, backed by his baying hounds
The coffin-bangers were about to arrive
With their vocal group, 'The Crypt-Kicker Five'

They played the monster mash
(The monster mash) It was a graveyard smash
(They played the mash) It caught on in a flash
(They played the mash) They played the monster mash

Out from his coffin, Drac's voice did ring
Seems he was troubled by just one thing
He opened the lid and shook his fist and said
"Whatever happened to my Transylvania Twist?

It's now the monster mash
(The monster mash) And it's a graveyard smash
(It's now the mash) It's caught on in a flash
(It's now the mash) It's now the monster mash

Now everything's cool, Drac's a part of the band
And my Monster Mash is the hit of the land
For you, the living, this mash was meant too
When you get to my door, tell them Boris sent you

Then you can monster mash
(The monster mash) And do my graveyard smash
(Then you can mash) You'll catch on in a flash
(Then you can mash) Then you can monster mash`,
    // Blanks transcribed from the deck's own numbering (1)-(8), Oct 2026 deck.
    // Eight single-word blanks, each answer appears on exactly ONE line in the
    // body (no repeats, no multi-entry ids). Deck "meant too" kept as sung —
    // that's the lyric, not a typo to fix.
    lyricBlanks: [
      {
        id: 1,
        prompt: "I was working in the ___, late one night",
        answer: "lab",
      },
      {
        id: 2,
        prompt: "And suddenly to my ________",
        answer: "surprise",
      },
      {
        id: 3,
        prompt: "From my laboratory in the ______ east",
        answer: "castle",
      },
      {
        id: 4,
        prompt: "To the master bedroom where the ________ feast",
        answer: "vampires",
      },
      {
        id: 5,
        prompt: "The scene was rockin', all were digging the ______",
        answer: "sounds",
      },
      {
        id: 6,
        prompt: "The coffin-bangers were about to ______",
        answer: "arrive",
      },
      {
        id: 7,
        prompt: "Out from his ______, Drac's voice did ring",
        answer: "coffin",
      },
      {
        id: 8,
        prompt: "And my Monster Mash is the hit of the ____",
        answer: "land",
      },
    ],
    // VERBATIM from the deck bio slide. Never rewrite.
    artistBio: `Bobby Pickett
Was an American singer, songwriter, actor and comedian. In 1962 he co-wrote a parody song called “monster mash”. The song parodied the dance fads which were popular at that time in the USA.
No major label wanted to touch the song. Only a tiny record label had the balls to release it. The song would turn out to be a hit and sold a million records.
	Bobby would never release a song as popular as this one. At the same time, the song continues being popular in the USA and can be heard a lot in October to get into the Halloween spirit.
	Let’s take a look at it.`,
    // songMeaning intentionally ABSENT — ratification 2026-09-16: Kyle dictates
    // his interpretation first; it gets pasted verbatim. Never AI-draft.
    lyricsIpa: [
      { line_index: 0, ipa_text: "aɪ wəz wɝkɪŋ ɪn ðə læb, leɪt wʌn naɪt" },
      { line_index: 1, ipa_text: "wɛn maɪ aɪz bɪhɛld ən ɪri saɪt" },
      { line_index: 2, ipa_text: "fɔɹ maɪ mɑnstɚ fɹʌm ɪz slæb, bəɡæn tə raɪz" },
      { line_index: 3, ipa_text: "ænd sʌdənli tə maɪ sɚpɹaɪz" },
      { line_index: 4, ipa_text: "hi dɪd ðə mɑnstɚ mæʃ" },
      { line_index: 5, ipa_text: "(ðə mɑnstɚ mæʃ) ɪt wəz ə ɡɹeɪvjɑɹd smæʃ" },
      { line_index: 6, ipa_text: "(hi dɪd ðə mæʃ) ɪt kɑt ɑn ɪn ə flæʃ" },
      { line_index: 7, ipa_text: "(hi dɪd ðə mæʃ) hi dɪd ðə mɑnstɚ mæʃ" },
      { line_index: 8, ipa_text: "fɹʌm maɪ ləbɔɹətɔɹi ɪn ðə kæsəl ist" },
      { line_index: 9, ipa_text: "tə ðə mæstɚ bɛdɹum wɛɹ ðə væmpaɪɹz fist" },
      { line_index: 10, ipa_text: "ðə ɡulz ɔl kem fɹʌm ðɛɹ hʌməl əboʊdz" },
      { line_index: 11, ipa_text: "tə ɡɛt ə dʒoʊlt fɹʌm maɪ ɪlɛktɹoʊdz" },
      { line_index: 12, ipa_text: "ðeɪ dɪd ðə mɑnstɚ mæʃ" },
      { line_index: 13, ipa_text: "(ðə mɑnstɚ mæʃ) ɪt wəz ə ɡɹeɪvjɑɹd smæʃ" },
      { line_index: 14, ipa_text: "(ðeɪ dɪd ðə mæʃ) ɪt kɑt ɑn ɪn ə flæʃ" },
      { line_index: 15, ipa_text: "(ðeɪ dɪd ðə mæʃ) ðeɪ dɪd ðə mɑnstɚ mæʃ" },
      { line_index: 16, ipa_text: "ðə zɑmbiz wɚ hævɪŋ fʌn (tɛnɪs ʃu, wɑ hu)" },
      { line_index: 17, ipa_text: "ðə pɑɹti həd dʒəst bɪɡʌn (tɛnɪs ʃu, wɑ hu)" },
      { line_index: 18, ipa_text: "ðə ɡɛsts ɪnkudɪd wʊlfmæn, dɹækjələ ænd ɪz sʌn" },
      { line_index: 19, ipa_text: "ðə sin wəz ɹɑkɪn, ɔl wɚ dɪɡɪŋ ðə saʊndz" },
      { line_index: 20, ipa_text: "aɪɡɔɹ ɑn tʃeɪnz, bækst baɪ ɪz beɪɪŋ haʊndz" },
      { line_index: 21, ipa_text: "ðə kɑfɪn beɪŋɡɚz wɚ əbaʊt tu əɹaɪv" },
      { line_index: 22, ipa_text: "wɪθ ðɛɹ voʊkəl ɡɹup, ðə kɹɪpt kɪkɚ faɪv" },
      { line_index: 23, ipa_text: "ðeɪ pleɪd ðə mɑnstɚ mæʃ" },
      { line_index: 24, ipa_text: "(ðə mɑnstɚ mæʃ) ɪt wəz ə ɡɹeɪvjɑɹd smæʃ" },
      { line_index: 25, ipa_text: "(ðeɪ pleɪd ðə mæʃ) ɪt kɑt ɑn ɪn ə flæʃ" },
      { line_index: 26, ipa_text: "(ðeɪ pleɪd ðə mæʃ) ðeɪ pleɪd ðə mɑnstɚ mæʃ" },
      { line_index: 27, ipa_text: "aʊt fɹʌm ɪz kɑfɪn, dɹæks vɔɪs dɪd ɹɪŋ" },
      { line_index: 28, ipa_text: "simz hi wəz tɹʌbəld baɪ dʒəst wʌn θɪŋ" },
      { line_index: 29, ipa_text: "hi oʊpənd ðə lɪd ənd ʃʊk ɪz fɪst ənd sɛd" },
      { line_index: 30, ipa_text: "wʌtɛvɚ hæpənd tə maɪ tɹænzɪlveɪnjə twɪst" },
      { line_index: 31, ipa_text: "ɪts naʊ ðə mɑnstɚ mæʃ" },
      { line_index: 32, ipa_text: "(ðə mɑnstɚ mæʃ) ænd ɪts ə ɡɹeɪvjɑɹd smæʃ" },
      { line_index: 33, ipa_text: "(ɪts naʊ ðə mæʃ) ɪts kɑt ɑn ɪn ə flæʃ" },
      { line_index: 34, ipa_text: "(ɪts naʊ ðə mæʃ) ɪts naʊ ðə mɑnstɚ mæʃ" },
      { line_index: 35, ipa_text: "naʊ ɛvɹiθɪŋz kul, dɹæks ə pɑɹt əv ðə bænd" },
      { line_index: 36, ipa_text: "ænd maɪ mɑnstɚ mæʃ ɪz ðə hɪt əv ðə lænd" },
      { line_index: 37, ipa_text: "fɔɹ ju, ðə lɪvɪŋ, ðɪs mæʃ wəz mɛnt tu" },
      { line_index: 38, ipa_text: "wɛn ju ɡɛt tə maɪ dɔɹ, tɛl ðəm bɔɹɪs sɛnt ju" },
      { line_index: 39, ipa_text: "ðɛn ju kæn mɑnstɚ mæʃ" },
      { line_index: 40, ipa_text: "(ðə mɑnstɚ mæʃ) ænd du maɪ ɡɹeɪvjɑɹd smæʃ" },
      { line_index: 41, ipa_text: "(ðɛn ju kæn mæʃ) jul kætʃ ɑn ɪn ə flæʃ" },
      { line_index: 42, ipa_text: "(ðɛn ju kæn mæʃ) ðɛn ju kæn mɑnstɚ mæʃ" },
    ],
  },
  {
    slug: "numb",
    title: "Numb",
    artist: "Linkin Park",
    level: "intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=kXYiU_JCYtU",
    body: `I'm tired of being what you want me to be
Feeling so faithless, lost under the surface
Don't know what you're expecting of me
Put under the pressure of walking in your shoes
(Caught in the undertow, just caught in the undertow)
Every step that I take is another mistake to you
(Caught in the undertow, just caught in the undertow)

I've become so numb, I can't feel you there
Become so tired, so much more aware
I'm becoming this, all I want to do
Is be more like me and be less like you

Can't you see that you're smothering me
Holding too tightly, afraid to lose control?
'Cause everything that you thought I would be
Has fallen apart right in front of you
(Caught in the undertow, just caught in the undertow)
Every step that I take is another mistake to you
(Caught in the undertow, just caught in the undertow)
And every second I waste is more than I can take

I've become so numb, I can't feel you there
Become so tired, so much more aware
I'm becoming this, all I want to do
Is be more like me and be less like you

And I know
I may end up failing too
But I know
You were just like me with someone disappointed in you

I've become so numb, I can't feel you there
Become so tired, so much more aware
I'm becoming this, all I want to do
Is be more like me and be less like you

I've become so numb, I can't feel you there
(I'm tired of being what you want me to be)
I've become so numb, I can't feel you there
(I'm tired of being what you want me to be)`,
    // Blanks transcribed from the deck's own numbering (1)-(9), Oct 2026 deck.
    // Kyle edited the deck blanks 2026-10-19: exposed words moved out of the
    // blanks -> (2) "Put under", (3) "another mistake", (5) "afraid",
    // (6) "in front of you". Transcribed verbatim; verified attempts = 0.
    // - (3) sits on TWO IDENTICAL verse lines -> ONE entry, two placements
    //   (checker's legit multi-line case).
    // - (4) "aware" sits on THREE IDENTICAL chorus lines -> ONE entry,
    //   three placements (same case).
    lyricBlanks: [
      {
        id: 1,
        prompt: "Feeling so _____, lost under the surface",
        answer: "faithless",
      },
      {
        id: 2,
        prompt: "___ ____ the pressure of walking in your shoes",
        answer: "Put under",
      },
      {
        id: 3,
        prompt: "Every step that I take is _____ _____ to you",
        answer: "another mistake",
      },
      {
        id: 4,
        prompt: "Become so tired, so much more _____",
        answer: "aware",
      },
      {
        id: 5,
        prompt: "Holding too tightly, _____ to lose control?",
        answer: "afraid",
      },
      {
        id: 6,
        prompt: "Has fallen apart right __ _____ __ ___",
        answer: "in front of you",
      },
      {
        id: 7,
        prompt: "And every second I _____ is more than I can take",
        answer: "waste",
      },
      {
        id: 8,
        prompt: "I may end up _____ too",
        answer: "failing",
      },
      {
        id: 9,
        prompt: "You were just like me with someone _____ in you",
        answer: "disappointed",
      },
    ],
    // VERBATIM from the deck bio slide. Never rewrite.
    artistBio: `Linkin Park
Is an American rock band formed in 1996. The band’s first international success came in 2000 upon the release of their debut album Hybrid Theory. Since then, they have become not only one of the of the most successful rock bands in the world, but also musical acts.
Their sound in the beginning was described as nu-metal, a rock genre distinguishable for its use of rapping and heavy sound, and depressed and angry lyrics. A lot of anger at the cool kids and parents.
Later on they incorporated more electronic into their sound.
The band has sold more than 100 million records worldwide.
Sadly, in 2017, lead singer Chester Bennington committed suicide.
In today’s class, we’ll look at one of their most popular songs from their sophomore album Meteora. A song about parents who put too much pressure on their children.`,
    // songMeaning intentionally ABSENT — ratification 2026-09-16: Kyle dictates
    // his interpretation first; it gets pasted verbatim. Never AI-draft.
    lyricsIpa: [
      { line_index: 0, ipa_text: "aɪm taɪɚd əv biɪŋ wʌt ju wɑnt mi tə bi" },
      { line_index: 1, ipa_text: "filɪŋ soʊ feɪθləs, lɔst ʌndɚ ðə sɝfəs" },
      { line_index: 2, ipa_text: "doʊnt noʊ wʌt jɚ ɪkspɛktɪŋ əv mi" },
      { line_index: 3, ipa_text: "pʊt ʌndɚ ðə pɹɛʃɚ əv wokɪŋ ɪn jɔɹ ʃuz" },
      { line_index: 4, ipa_text: "(kɑt ɪn ði ʌndɚtoʊ, dʒəst kɑt ɪn ði ʌndɚtoʊ)" },
      { line_index: 5, ipa_text: "ɛvɹi stɛp ðæt aɪ teɪk ɪz ənʌðɚ mɪsteɪk tə ju" },
      { line_index: 6, ipa_text: "(kɑt ɪn ði ʌndɚtoʊ, dʒəst kɑt ɪn ði ʌndɚtoʊ)" },
      { line_index: 7, ipa_text: "aɪv bɪkʌm soʊ nʌm, aɪ kænt fil ju ðɛɹ" },
      { line_index: 8, ipa_text: "bɪkʌm soʊ taɪɚd, soʊ mʌtʃ mɔɹ əwɛɹ" },
      { line_index: 9, ipa_text: "aɪm bɪkʌmɪŋ ðɪs, ɔl aɪ wɑnt tə du" },
      { line_index: 10, ipa_text: "ɪz bi mɔɹ laɪk mi ænd bi lɛs laɪk ju" },
      { line_index: 11, ipa_text: "kænt ju si ðæt jɚ smʌðɚɪŋ mi" },
      { line_index: 12, ipa_text: "hoʊldɪŋ tu taɪtli, əfɹeɪd tə luz kəntɹoʊl" },
      { line_index: 13, ipa_text: "kəz ɛvɹiθɪŋ ðæt ju θɔt aɪ wʊd bi" },
      { line_index: 14, ipa_text: "hæz fɑlən əpɑɹt raɪt ɪn fɹʌnt əv ju" },
      { line_index: 15, ipa_text: "(kɑt ɪn ði ʌndɚtoʊ, dʒəst kɑt ɪn ði ʌndɚtoʊ)" },
      { line_index: 16, ipa_text: "ɛvɹi stɛp ðæt aɪ teɪk ɪz ənʌðɚ mɪsteɪk tə ju" },
      { line_index: 17, ipa_text: "(kɑt ɪn ði ʌndɚtoʊ, dʒəst kɑt ɪn ði ʌndɚtoʊ)" },
      { line_index: 18, ipa_text: "ænd ɛvɹi sɛkənd aɪ weɪst ɪz mɔɹ ðæn aɪ kæn teɪk" },
      { line_index: 19, ipa_text: "aɪv bɪkʌm soʊ nʌm, aɪ kænt fil ju ðɛɹ" },
      { line_index: 20, ipa_text: "bɪkʌm soʊ taɪɚd, soʊ mʌtʃ mɔɹ əwɛɹ" },
      { line_index: 21, ipa_text: "aɪm bɪkʌmɪŋ ðɪs, ɔl aɪ wɑnt tə du" },
      { line_index: 22, ipa_text: "ɪz bi mɔɹ laɪk mi ænd bi lɛs laɪk ju" },
      { line_index: 23, ipa_text: "ænd aɪ noʊ" },
      { line_index: 24, ipa_text: "aɪ meɪ ɛnd ʌp feɪlɪŋ tu" },
      { line_index: 25, ipa_text: "bʌt aɪ noʊ" },
      { line_index: 26, ipa_text: "ju wɚ dʒəst laɪk mi wɪθ sʌmwʌn dɪsəpɔɪntɪd ɪn ju" },
      { line_index: 27, ipa_text: "aɪv bɪkʌm soʊ nʌm, aɪ kænt fil ju ðɛɹ" },
      { line_index: 28, ipa_text: "bɪkʌm soʊ taɪɚd, soʊ mʌtʃ mɔɹ əwɛɹ" },
      { line_index: 29, ipa_text: "aɪm bɪkʌmɪŋ ðɪs, ɔl aɪ wɑnt tə du" },
      { line_index: 30, ipa_text: "ɪz bi mɔɹ laɪk mi ænd bi lɛs laɪk ju" },
      { line_index: 31, ipa_text: "aɪv bɪkʌm soʊ nʌm, aɪ kænt fil ju ðɛɹ" },
      { line_index: 32, ipa_text: "(aɪm taɪɚd əv biɪŋ wʌt ju wɑnt mi tə bi)" },
      { line_index: 33, ipa_text: "aɪv bɪkʌm soʊ nʌm, aɪ kænt fil ju ðɛɹ" },
      { line_index: 34, ipa_text: "(aɪm taɪɚd əv biɪŋ wʌt ju wɑnt mi tə bi)" },
    ],
  },
  {
    slug: "im-with-you",
    title: "I'm with You",
    artist: "Avril Lavigne",
    level: "pre-intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=dGR65RWwzg8",
    // 2026-11-18 REDO: Kyle rejected the deck-based encoding — the deck's lyric
    // slides omit the 2nd chorus and the outro repeats, so the alineador could
    // never line up. Body below = Kyle's own full lyrics (52 sung lines),
    // verbatim including "standin' on the bridge", "Tryin' to figure out".
    // Deck blank slides say "I'm standing on a bridge" — the deck text differs
    // from the real song; prompts follow the REAL lyrics.
    body: `I'm standin' on the bridge
I'm waitin' in the dark
I thought that you'd be here by now
There's nothing but the rain
No footsteps on the ground
I'm listening, but there's no sound

Isn't anyone tryin' to find me?
Won't somebody come take me home?
It's a damn cold night
Tryin' to figure out this life
Won't you take me by the hand
Take me somewhere new?
I don't know who you are, but I
I'm with you
I'm with you, hm

I'm looking for a place
I'm searching for a face
Is anybody here I know?
'Cause nothing's going right
And everything's a mess
And no one likes to be alone

Isn't anyone tryin' to find me?
Won't somebody come take me home?
It's a damn cold night
Tryin' to figure out this life
Won't you take me by the hand
Take me somewhere new?
I don't know who you are, but I
I'm with you
I'm with you, yeah-yeah

Oh, why is everything so confusing?
Maybe I'm just out of my mind
Yeah, yeah-yeah, yeah-yeah
Yeah-yeah, yeah-yeah, yeah

It's a damn cold night
Tryin' to figure out this life
Won't you take me by the hand
Take me somewhere new?
I don't know who you are, but I
I'm with you
I'm with you

Take me by the hand
Take me somewhere new
I don't know who you are, but I
I'm with you
I'm with you

Take me by the hand
Take me somewhere new
I don't know who you are, but I
I'm with you, oh
I'm with you
I'm with you`,
    // Blanks (1)-(7). (3) "damn" and (4) "figure out" each sit on THREE
    // identical chorus lines -> ONE entry, three placements (legit case).
    lyricBlanks: [
      {
        id: 1,
        prompt: "I'm standin' on the ________",
        answer: "bridge",
      },
      {
        id: 2,
        prompt: "No footsteps on the ________",
        answer: "ground",
      },
      {
        id: 3,
        prompt: "It's a ____ cold night",
        answer: "damn",
      },
      {
        id: 4,
        prompt: "Tryin' to ________ ___ this life",
        answer: "figure out",
      },
      {
        id: 5,
        prompt: "I'm ___________ for a face",
        answer: "searching",
      },
      {
        id: 6,
        prompt: "And everything's a ____",
        answer: "mess",
      },
      {
        id: 7,
        prompt: "Oh, why is everything so ___________?",
        answer: "confusing",
      },
    ],
    // VERBATIM from the deck bio slide. Never rewrite.
    artistBio: `Avril Lavigne
Is a Canadian singer and songwriter born in Ontario. Avril comes from a middle-class Christian family. She began getting experience as a singer performing at country fairs. She sang mostly country and gospel music. One of her major influences as a young girl was Canadian country pop superstar Shania Twain.
Even though she grew up singing country and gospel music, it was a skateboarding/punk style that defined her when she signed her first record deal.
Her first album Let Go was a huge hit. Almost overnight, Avril became an idol to teenage girls around the world. She was very different from the typical over-sexualized pop stars of that time like Christina Aguilera and Britney Spears.
Today we’ll take a look at one of her most famous singles from her debut album “I’m with you".`,
    // songMeaning intentionally ABSENT — ratification 2026-09-16: Kyle dictates
    // his interpretation first; it gets pasted verbatim. Never AI-draft.
    lyricsIpa: [
      { line_index: 0, ipa_text: "aɪm ˈstændɪn ɑn ðə brɪdʒ" },
      { line_index: 1, ipa_text: "aɪm ˈweɪtɪn ɪn ðə dɑɹk" },
      { line_index: 2, ipa_text: "aɪ ˈθɔt ðətʃud bi hɪɹ baɪ naʊ" },
      { line_index: 3, ipa_text: "ðɛɹz ˈnʌθɪŋ bʌt ðə ɹeɪn" },
      { line_index: 4, ipa_text: "noʊ ˈfʊtstɛps ɑn ðə ɡɹaʊnd" },
      { line_index: 5, ipa_text: "aɪm ˈlɪsənɪŋ, bʌt ðɛɹz noʊ saʊnd" },
      { line_index: 6, ipa_text: "ˈɪzənt ˈɛniwʌn ˈtɹaɪɪn tə faɪnd mi" },
      { line_index: 7, ipa_text: "woʊnt ˈsʌmbədi kʌm ˈteɪk mi hoʊm" },
      { line_index: 8, ipa_text: "ɪts ə dæm koʊld naɪt" },
      { line_index: 9, ipa_text: "ˈtɹaɪɪn tə ˈfɪɡjɚ aʊt ðɪs laɪf" },
      { line_index: 10, ipa_text: "woʊntʃu ˈteɪk mi baɪ ðə hænd" },
      { line_index: 11, ipa_text: "ˈteɪk mi ˈsʌmwɛɹ nu" },
      { line_index: 12, ipa_text: "aɪ doʊnt noʊ hu jʊ ɑɹ, bʌt aɪ" },
      { line_index: 13, ipa_text: "aɪm wɪθ ju" },
      { line_index: 14, ipa_text: "aɪm wɪθ ju, hm" },
      { line_index: 15, ipa_text: "aɪm ˈlʊkɪŋ fɚɹ ə ˈpleɪs" },
      { line_index: 16, ipa_text: "aɪm ˈsɜɹtʃɪŋ fɚɹ ə ˈfeɪs" },
      { line_index: 17, ipa_text: "ɪz ˈɛnibɑdi hɪɹ aɪ noʊ" },
      { line_index: 18, ipa_text: "kəz ˈnʌθɪŋz ˈɡoʊɪŋ ɹaɪt" },
      { line_index: 19, ipa_text: "ænd ˈɛvɹiθɪŋz ə ˈmɛs" },
      { line_index: 20, ipa_text: "ænd noʊ wʌn laɪks tə bi əˈloʊn" },
      { line_index: 21, ipa_text: "ˈɪzənt ˈɛniwʌn ˈtɹaɪɪn tə faɪnd mi" },
      { line_index: 22, ipa_text: "woʊnt ˈsʌmbədi kʌm ˈteɪk mi hoʊm" },
      { line_index: 23, ipa_text: "ɪts ə dæm koʊld naɪt" },
      { line_index: 24, ipa_text: "ˈtɹaɪɪn tə ˈfɪɡjɚ aʊt ðɪs laɪf" },
      { line_index: 25, ipa_text: "woʊntʃu ˈteɪk mi baɪ ðə hænd" },
      { line_index: 26, ipa_text: "ˈteɪk mi ˈsʌmwɛɹ nu" },
      { line_index: 27, ipa_text: "aɪ doʊnt noʊ hu jʊ ɑɹ, bʌt aɪ" },
      { line_index: 28, ipa_text: "aɪm wɪθ ju" },
      { line_index: 29, ipa_text: "aɪm wɪθ ju, jɛ-jɛ" },
      { line_index: 30, ipa_text: "oʊ, waɪ ɪz ˈɛvɹiθɪŋ soʊ kənˈfjuzɪŋ" },
      { line_index: 31, ipa_text: "ˈmeɪbi aɪm dʒʌst aʊt əv maɪ maɪnd" },
      { line_index: 32, ipa_text: "jɛ, jɛ-jɛ, jɛ-jɛ" },
      { line_index: 33, ipa_text: "jɛ-jɛ, jɛ-jɛ, jɛ" },
      { line_index: 34, ipa_text: "ɪts ə dæm koʊld naɪt" },
      { line_index: 35, ipa_text: "ˈtɹaɪɪn tə ˈfɪɡjɚ aʊt ðɪs laɪf" },
      { line_index: 36, ipa_text: "woʊntʃu ˈteɪk mi baɪ ðə hænd" },
      { line_index: 37, ipa_text: "ˈteɪk mi ˈsʌmwɛɹ nu" },
      { line_index: 38, ipa_text: "aɪ doʊnt noʊ hu jʊ ɑɹ, bʌt aɪ" },
      { line_index: 39, ipa_text: "aɪm wɪθ ju" },
      { line_index: 40, ipa_text: "aɪm wɪθ ju" },
      { line_index: 41, ipa_text: "ˈteɪk mi baɪ ðə hænd" },
      { line_index: 42, ipa_text: "ˈteɪk mi ˈsʌmwɛɹ nu" },
      { line_index: 43, ipa_text: "aɪ doʊnt noʊ hu jʊ ɑɹ, bʌt aɪ" },
      { line_index: 44, ipa_text: "aɪm wɪθ ju" },
      { line_index: 45, ipa_text: "aɪm wɪθ ju" },
      { line_index: 46, ipa_text: "ˈteɪk mi baɪ ðə hænd" },
      { line_index: 47, ipa_text: "ˈteɪk mi ˈsʌmwɛɹ nu" },
      { line_index: 48, ipa_text: "aɪ doʊnt noʊ hu jʊ ɑɹ, bʌt aɪ" },
      { line_index: 49, ipa_text: "aɪm wɪθ ju, oʊ" },
      { line_index: 50, ipa_text: "aɪm wɪθ ju" },
      { line_index: 51, ipa_text: "aɪm wɪθ ju" },
    ],
  },
  {
    slug: "cry-me-a-river",
    title: "Cry Me a River",
    artist: "Justin Timberlake",
    level: "intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=DksSPZTZES0",
    // Body = Kyle's lyrics VERBATIM (2026-11-18 second paste, WITH echo
    // vocals and all repeat lines, 86 non-empty lines). First seed wrongly
    // dropped the parenthetical echoes and 4 repeat lines (82 lines), which
    // desynced his tap-aligned line_timestamps after line 31.
    // Stanza breaks only; they don't count as lyric lines.
    body: `You were my sun
You were my earth
But you didn't know all the ways I loved you, no
So you took a chance
And made other plans
But I bet you didn't think that they would come crashing down, no

You don't have to say, what you did
I already know, I found out from him
Now there's just no chance
For you and me
There'll never be
And don't it make you sad about it?

You told me you love me
Why did you leave me all alone?
Now you tell me you need me
When you call me on the phone
Girl, I refuse
You must have me confused with some other guy
The bridges were burned
Now it's your turn, to cry
Cry me a river
Cry me a river
Cry me a river
Cry me a river (yeah, yeah)

You know that they say that some things are better left unsaid
And it wasn't like you only talked to him and you know it
Don't act like you don't know it
And all of these things people told me
Keep messin' with my head (messin' with my head)
Should've picked honesty
Then you may not have blown it (yeah)
You don't have to say (don't have to say)

What you did (what you did)
I already know (I already know)
I found out from him (uh)
Now there's just no chance (no chance)
For you and me (you and me)
There'll never be
Don't it make you sad about it?
You told me you love me

Why did you leave me all alone (all alone)
Now you tell me you need me
When you call me on the phone (when you call me on the phone)
Girl, I refuse
You must have me confused with some other guy (I'm not like them baby)
The bridges were burned
Now it's your turn (it's your turn) to cry
So cry me a river (go on and just)
Cry me a river (go on and just)
Cry me a river (baby, go on and just)
Cry me a river (yeah, yeah)
Oh (oh!)

The damage is done, so I guess I be leaving
Oh (oh!)
The damage is done, so I guess I be leaving
Oh (oh!)
The damage is done, so I guess I be leaving
Oh (oh!)
The damage is done, so I guess I be, leaving
You don't have to say (you don't have to say)

What you did (what you did)
I already know (I already know)
I found out from him (uh)
Now there's just no chance (no chance)
For you and me (you and me)
There'll never be
Don't it make you sad about it?
Cry me a river (go on and just)

Cry me a river (baby, go on and just)
Cry me a river (you can go on and just)
Cry me a river (yeah, yeah)
Cry me a river (baby, go on and just)
Cry me a river (go on and just)
Cry me a river (come on baby, cry)
Cry me a river (I don't wanna cry no more, yeah yeah)
Cry me a river

Cry me a river, oh
Cry me a river, oh
Cry me a river, oh
Cry me a river (cry me, cry me) oh
Cry me a river (cry me, cry me) oh
Cry me a river (cry me, cry me) oh
Cry me a river (cry me, cry me) oh
Cry me a river (cry me, cry me) oh
Cry me a river (cry me, cry me) oh
Cry me a river (cry me, cry me)`,
    // Blanks transcribed verbatim from Kyle's worksheet (2026-11-18),
    // ids (1)-(9) in order of first appearance (2026-11-18: Kyle added
    // "blown" as (8) and shifted "damage" to (9)). The bridge/chorus repeats
    // reuse the same ids (one entry per unique blank).
    lyricBlanks: [
      {
        id: 1,
        prompt: "So you took a _____",
        answer: "chance",
      },
      {
        id: 2,
        prompt:
          "But I bet you didn't think that they would come _____ _____",
        answer: "crashing down",
      },
      {
        id: 3,
        prompt: "And don't it make you ___ ___ __?",
        answer: "sad about it",
      },
      {
        id: 4,
        prompt: "Girl, I _____",
        answer: "refuse",
      },
      {
        id: 5,
        prompt: "The bridges were _____",
        answer: "burned",
      },
      {
        id: 6,
        prompt:
          "You know that they say that some things are better left _____",
        answer: "unsaid",
      },
      {
        id: 7,
        prompt: "Keep _____ with my head",
        answer: "messin'",
      },
      {
        id: 8,
        prompt: "Then you may not have _____ it",
        answer: "blown",
      },
      {
        id: 9,
        prompt: "The _____ is done",
        answer: "damage",
      },
    ],
    // VERBATIM from Kyle's mini bio (2026-11-18). Never rewrite.
    artistBio: `What is there to say? He is one of the biggest pop stars in the world. His career started with the boy band N’Sync, but 8 years later he would start his solo career with the album Justified. 
We will be taking a look at his single “Cry Me a River” from his debut album. Supposedly it is a song about his breakup with Britney Spears in 2002. Rolling Stone has called the song one of the greatest pop songs ever made. Many people call the video a defining moment of the 2000’s. 
Let’s take a look.`,
    // songMeaning intentionally ABSENT — ratification 2026-09-16: Kyle dictates
    // his interpretation first; it gets pasted verbatim. Never AI-draft.
  },
  {
    // Last Christmas (pre-int, Dec 2026). Deck "Pre-Int Music: Last Christmas".
    // Body = the deck's Lyric slide layout, with [Chorus] blocks expanded to
    // the actual chorus text. The deck omitted the chorus PAIR between verse 1
    // and verse 2 (real song order: chorus x2, V1, chorus x2, V2, chorus x2,
    // bridge); those two choruses are restored (same class of omission Kyle
    // rejected on I'm With You). Deck says "recognize"/"under cover"; kept.
    slug: "last-christmas",
    title: "Last Christmas",
    artist: "Wham!",
    level: "pre-intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=E8gmARGvPlI",
    body: `Last Christmas
I gave you my heart
But the very next day you gave it away
This year
To save me from tears
I'll give it to someone special

Last Christmas
I gave you my heart
But the very next day you gave it away
This year
To save me from tears
I'll give it to someone special

Once bitten and twice shy
I keep my distance
But you still catch my eye
Tell me, baby
Do you recognize me?
Well, it's been a year
It doesn't surprise me

“Merry Christmas” I wrapped it up and sent it
With a note saying "I love you"
I meant it
Now I know what a fool I've been
But if you kissed me now
I know you'd fool me again

Last Christmas
I gave you my heart
But the very next day you gave it away
This year
To save me from tears
I'll give it to someone special

Last Christmas
I gave you my heart
But the very next day you gave it away
This year
To save me from tears
I'll give it to someone special

A crowded room
Friends with tired eyes
I'm hiding from you
And your soul of ice
My god, I thought you were someone to rely on
Me? I guess I was a shoulder to cry on

A face on a lover with a fire in his heart
A man under cover, but you tore me apart
Now I've found a real love. You'll never fool me again

Last Christmas
I gave you my heart
But the very next day you gave it away
This year
To save me from tears
I'll give it to someone special

Last Christmas
I gave you my heart
But the very next day you gave it away
This year
To save me from tears
I'll give it to someone special

A face on a lover with a fire in his heart
I gave you my heart
A man under cover, but you tore him apart
Maybe next year I'll give it to someone—
I'll give it to someone special`,
    // Blanks (1)-(10), Kyle's deck numbering. (1)+(2) sit on the chorus,
    // which repeats 6x with identical lines -> ONE entry each; placeLyricBlanks
    // matches every identical line. (7) "fool" and (10) "tore" sit on two or
    // three DIFFERENT lines -> one entry per distinct line, same id.
    lyricBlanks: [
      {
        id: 1,
        prompt: "But the very next day you ______ __ ______",
        answer: "gave it away",
      },
      {
        id: 2,
        prompt: "To save me from _____",
        answer: "tears",
      },
      {
        id: 3,
        prompt: "Once bitten and twice ____",
        answer: "shy",
      },
      {
        id: 4,
        prompt: "But you still _____ my eye",
        answer: "catch",
      },
      {
        id: 5,
        prompt: "It doesn't ________ me",
        answer: "surprise",
      },
      {
        id: 6,
        prompt: "“Merry Christmas” I ________ it up and sent it",
        answer: "wrapped",
      },
      {
        id: 7,
        prompt: "Now I know what a ____ I've been",
        answer: "fool",
      },
      {
        id: 7,
        prompt: "I know you'd ____ me again",
        answer: "fool",
      },
      {
        id: 7,
        prompt: "Now I've found a real love. You'll never ____ me again",
        answer: "fool",
      },
      {
        id: 8,
        prompt: "I'm ______ from you",
        answer: "hiding",
      },
      {
        id: 9,
        prompt: "My god, I thought you were someone to ___ on",
        answer: "rely",
      },
      {
        id: 10,
        prompt: "A man under cover, but you ____ me apart",
        answer: "tore",
      },
      {
        id: 10,
        prompt: "A man under cover, but you ____ him apart",
        answer: "tore",
      },
    ],
    // VERBATIM from the deck bio slide. Never rewrite.
    artistBio: `Wham! was a British pop duo formed in 1981 by George Michael and Andrew Ridgeley, two school friends from Bushey, England. They became one of the most successful pop acts of the 1980s, combining catchy melodies, dance rhythms, and youthful energy. Their debut album, Fantastic (1983), introduced them to British audiences, while their second album, Make It Big (1984), brought international success with hits such as “Wake Me Up Before You Go-Go,” “Everything She Wants,” and “Careless Whisper.”
Wham! became famous for their colourful music videos, energetic performances, and fashionable image. In 1985, they became the first Western pop group to perform in China, attracting considerable international attention. Despite their success, the duo decided to separate in 1986 so George Michael could focus on his solo career. Their farewell concert at Wembley Stadium attracted tens of thousands of fans. Although their time together was relatively short, Wham! remains one of the defining pop acts of the 1980s.`,
    // songMeaning intentionally ABSENT — ratification 2026-09-16: Kyle dictates
    // his interpretation first; it gets pasted verbatim. Never AI-draft.
    lyricsIpa: [
      { line_index: 0, ipa_text: "læst ˈkɹɪsməs" },
      { line_index: 1, ipa_text: "aɪ ɡeɪv ju maɪ hɑɹt" },
      { line_index: 2, ipa_text: "bʌt ðə ˈvɛɹi nɛkst deɪ ju ɡeɪv ɪt əˈweɪ" },
      { line_index: 3, ipa_text: "ðɪs jɪɹ" },
      { line_index: 4, ipa_text: "tə seɪv mi fɹəm tɪɹz" },
      { line_index: 5, ipa_text: "aɪl ɡɪv ɪt tə ˈsʌmwʌn ˈspɛʃəl" },
      { line_index: 6, ipa_text: "læst ˈkɹɪsməs" },
      { line_index: 7, ipa_text: "aɪ ɡeɪv ju maɪ hɑɹt" },
      { line_index: 8, ipa_text: "bʌt ðə ˈvɛɹi nɛkst deɪ ju ɡeɪv ɪt əˈweɪ" },
      { line_index: 9, ipa_text: "ðɪs jɪɹ" },
      { line_index: 10, ipa_text: "tə seɪv mi fɹəm tɪɹz" },
      { line_index: 11, ipa_text: "aɪl ɡɪv ɪt tə ˈsʌmwʌn ˈspɛʃəl" },
      { line_index: 12, ipa_text: "wʌns ˈbɪtən ənd twaɪs ʃaɪ" },
      { line_index: 13, ipa_text: "aɪ kip maɪ ˈdɪstəns" },
      { line_index: 14, ipa_text: "bʌt ju stɪl kætʃ maɪ aɪ" },
      { line_index: 15, ipa_text: "tɛl mi, ˈbeɪbi" },
      { line_index: 16, ipa_text: "dəju ˈɹɛkəɡnaɪz mi" },
      { line_index: 17, ipa_text: "wɛl, ɪts bɪn ə jɪɹ" },
      { line_index: 18, ipa_text: "ɪt ˈdʌzənt sɚˈpɹaɪz mi" },
      { line_index: 19, ipa_text: "ˈmɛɹi ˈkɹɪsməs, aɪ ɹæpt ɪt ʌp ənd sɛnt ɪt" },
      { line_index: 20, ipa_text: "wɪθ ə noʊt ˈseɪɪŋ aɪ lʌv ju" },
      { line_index: 21, ipa_text: "aɪ mɛnt ɪt" },
      { line_index: 22, ipa_text: "naʊ aɪ noʊ wʌt ə ful aɪv bɪn" },
      { line_index: 23, ipa_text: "bʌt ɪf ju kɪst mi naʊ" },
      { line_index: 24, ipa_text: "aɪ noʊ jud ful mi əˈɡɛn" },
      { line_index: 25, ipa_text: "læst ˈkɹɪsməs" },
      { line_index: 26, ipa_text: "aɪ ɡeɪv ju maɪ hɑɹt" },
      { line_index: 27, ipa_text: "bʌt ðə ˈvɛɹi nɛkst deɪ ju ɡeɪv ɪt əˈweɪ" },
      { line_index: 28, ipa_text: "ðɪs jɪɹ" },
      { line_index: 29, ipa_text: "tə seɪv mi fɹəm tɪɹz" },
      { line_index: 30, ipa_text: "aɪl ɡɪv ɪt tə ˈsʌmwʌn ˈspɛʃəl" },
      { line_index: 31, ipa_text: "læst ˈkɹɪsməs" },
      { line_index: 32, ipa_text: "aɪ ɡeɪv ju maɪ hɑɹt" },
      { line_index: 33, ipa_text: "bʌt ðə ˈvɛɹi nɛkst deɪ ju ɡeɪv ɪt əˈweɪ" },
      { line_index: 34, ipa_text: "ðɪs jɪɹ" },
      { line_index: 35, ipa_text: "tə seɪv mi fɹəm tɪɹz" },
      { line_index: 36, ipa_text: "aɪl ɡɪv ɪt tə ˈsʌmwʌn ˈspɛʃəl" },
      { line_index: 37, ipa_text: "ə ˈkɹaʊdɪd ɹum" },
      { line_index: 38, ipa_text: "fɹɛndz wɪθ ˈtaɪɚd aɪz" },
      { line_index: 39, ipa_text: "aɪm ˈhaɪdɪŋ fɹʌm ju" },
      { line_index: 40, ipa_text: "ənd jʊɹ soʊl əv aɪs" },
      { line_index: 41, ipa_text: "maɪ ɡɑd, aɪ θɔt ju wɚ ˈsʌmwʌn tə ɹɪˈlaɪ ɑn" },
      { line_index: 42, ipa_text: "mi? aɪ ɡɛs aɪ wʌz ə ˈʃoʊldɚ tə kɹaɪ ɑn" },
      { line_index: 43, ipa_text: "ə feɪs ɑn ə ˈlʌvɚ wɪθ ə ˈfaɪɚ ɪn hɪz hɑɹt" },
      { line_index: 44, ipa_text: "ə mæn ˈʌndɚ kʌvɚ, bʌt ju tɔɹ mi əˈpɑɹt" },
      { line_index: 45, ipa_text: "naʊ aɪv faʊnd ə ˈɹil lʌv. jul ˈnɛvɚ ful mi əˈɡɛn" },
      { line_index: 46, ipa_text: "læst ˈkɹɪsməs" },
      { line_index: 47, ipa_text: "aɪ ɡeɪv ju maɪ hɑɹt" },
      { line_index: 48, ipa_text: "bʌt ðə ˈvɛɹi nɛkst deɪ ju ɡeɪv ɪt əˈweɪ" },
      { line_index: 49, ipa_text: "ðɪs jɪɹ" },
      { line_index: 50, ipa_text: "tə seɪv mi fɹəm tɪɹz" },
      { line_index: 51, ipa_text: "aɪl ɡɪv ɪt tə ˈsʌmwʌn ˈspɛʃəl" },
      { line_index: 52, ipa_text: "læst ˈkɹɪsməs" },
      { line_index: 53, ipa_text: "aɪ ɡeɪv ju maɪ hɑɹt" },
      { line_index: 54, ipa_text: "bʌt ðə ˈvɛɹi nɛkst deɪ ju ɡeɪv ɪt əˈweɪ" },
      { line_index: 55, ipa_text: "ðɪs jɪɹ" },
      { line_index: 56, ipa_text: "tə seɪv mi fɹəm tɪɹz" },
      { line_index: 57, ipa_text: "aɪl ɡɪv ɪt tə ˈsʌmwʌn ˈspɛʃəl" },
      { line_index: 58, ipa_text: "ə feɪs ɑn ə ˈlʌvɚ wɪθ ə ˈfaɪɚ ɪn hɪz hɑɹt" },
      { line_index: 59, ipa_text: "aɪ ɡeɪv ju maɪ hɑɹt" },
      { line_index: 60, ipa_text: "ə mæn ˈʌndɚ kʌvɚ, bʌt ju tɔɹ hɪm əˈpɑɹt" },
      { line_index: 61, ipa_text: "ˈmeɪbi nɛkst jɪɹ aɪl ɡɪv ɪt tə ˈsʌmwʌn" },
      { line_index: 62, ipa_text: "aɪl ɡɪv ɪt tə ˈsʌmwʌn ˈspɛʃəl" },
    ],
  },
  {
    // Baby, It's Cold Outside (int, Dec 2026). Deck "3. Int Music: Baby, It's
    // Cold Outside". KYLE DECISIONS (2026-12-15 clarify): keep the deck's
    // embedded video (Idina Menzel & Michael Bublé official, 6bbuBubZ1yE) and
    // re-encode body + blanks from the lyrics THAT RECORDING sings; bio stays
    // VERBATIM even though it names the Shania Twain duet (his call, do not
    // touch). The deck lyric slide is the classic version; the Menzel recording
    // differs in ~10 lines (soda pop, was that a wink, get home for dinner,
    // cast you aside, thanks for the show, another dance more, your comb,
    // thrill when I touch your hand, don't you see, got pneumonia, hold out
    // tail). Body below = Genius (Menzel & Bublé), sequential line layout like
    // the deck, INCLUDING the sung interlude and spoken outro (deck omitted
    // both). Deck's unnumbered "Like waves on a tropical _____" blank dropped:
    // real line is "Waves upon a tropical shore" and Kyle never numbered it.
    slug: "baby-its-cold-outside",
    title: "Baby, It's Cold Outside",
    artist: "Michael Bublé",
    level: "intermediate",
    youtubeUrl: "https://www.youtube.com/watch?v=6bbuBubZ1yE",
    body: `I really can't stay
Baby, it's cold outside
I've got to go away
Baby, it's cold outside
This evening has been
Been hoping that you'd drop in
So very nice
I'll hold your hands, they're just like ice
My mother will start to worry
Beautiful, what's your hurry?
My father will be pacing the floor
Listen to that fireplace roar
So really I'd better scurry
Beautiful, please don't hurry
But maybe just a soda pop more
I'll put some records on while I pour

The neighbors might think
Baby, it's bad out there
Say, was that a wink?
No cabs to be had out there
I wish I knew how
Your eyes are like starlight now
To break this spell
I'll take your hat, your hair looks swell
I ought to get home for dinner
Mind if I move in closer?
So it's time for me to cast you aside
What's the sense in hurting my pride?
I really can't stay
Baby, don't hold out
Baby it's cold outside

You're very pushy, you know
I'd like to think of it as opportunistic

I simply must go
Baby, it's cold outside
So thanks for the show
But, baby, it's cold outside
The welcome has been
How lucky that you dropped in
So nice and warm
Look out the window at that storm
My sister will be suspicious
Gosh, your lips look delicious
My brother will be there at the door
Waves upon a tropical shore
My maiden aunt's mind is vicious
Gosh, your lips are delicious
But maybe just another dance more
Never such a blizzard before

I've got to get home
Baby, you'll freeze out there
Say, lend me your comb?
It's up to your knees out there
You've really been grand
I thrill when I touch your hand
But don't you see?
How can you do this thing to me?
There's bound to be talk tomorrow
Think of my life-long sorrow
At least there will be plenty implied
If you got pneumonia and died
I really can't stay
Get over that hold out
Baby it's cold
Baby it's cold outside

Okay, fine, just another drink
That took a lot of convincing`,
    // Blanks (1)-(14), Kyle's deck numbering, ids 2 and 10 each sit on two
    // DIFFERENT lines (two entries, same id). Word "delicious" also blanks on
    // both 10 lines; "look"/"are" stay visible text. Prompts reconstruct the
    // MENZEL recording's lines, not the deck's.
    lyricBlanks: [
      {
        id: 1,
        prompt: "Been hoping that you'd ______ __",
        answer: "drop in",
      },
      {
        id: 2,
        prompt: "Beautiful, what's your _____?",
        answer: "hurry",
      },
      {
        id: 2,
        prompt: "Beautiful, please don't _____",
        answer: "hurry",
      },
      {
        id: 3,
        prompt: "So really I'd better ______",
        answer: "scurry",
      },
      {
        id: 4,
        prompt: "I'll put some records on while I ____",
        answer: "pour",
      },
      {
        id: 5,
        prompt: "No ____ to be had out there",
        answer: "cabs",
      },
      {
        id: 6,
        prompt: "To break this _____",
        answer: "spell",
      },
      {
        id: 7,
        prompt: "What's the sense in hurting my _____?",
        answer: "pride",
      },
      {
        id: 8,
        prompt: "Baby, don't ____ ___",
        answer: "hold out",
      },
      {
        id: 9,
        prompt: "How lucky that you ______ __",
        answer: "dropped in",
      },
      {
        id: 10,
        prompt: "Gosh, your lips look _________",
        answer: "delicious",
      },
      {
        id: 10,
        prompt: "Gosh, your lips ___ _________",
        answer: "are delicious",
      },
      {
        id: 11,
        prompt: "Never such a ________ before",
        answer: "blizzard",
      },
      {
        id: 12,
        prompt: "Baby, you'll _______ out there",
        answer: "freeze",
      },
      {
        id: 13,
        prompt: "There's ______ __ be talk tomorrow",
        answer: "bound to",
      },
      {
        id: 14,
        prompt: "At least there will be plenty _______",
        answer: "implied",
      },
      {
        // Kyle's deck masks "tropical ______" unnumbered (his 2026-12-15
        // correction: it IS a blank). Numbered 15, kept after his deck's
        // 1-14; first-appearance order would insert it mid-sequence but
        // that would renumber his printed 11-14.
        id: 15,
        prompt: "Waves upon a tropical _____",
        answer: "shore",
      },
    ],
    // VERBATIM from the deck bio slide (Kyle's call 2026-12-15: leave the
    // Twain paragraph untouched even though the video is the Menzel duet).
    // Never rewrite.
    artistBio: `Michael Bublé is a Canadian singer born on September 9, 1975, in Burnaby, British Columbia. He became internationally famous for his smooth voice and his modern interpretations of traditional jazz, swing, and pop standards. Although he released several successful albums, he is particularly associated with Christmas music. His 2011 album, Christmas, features popular songs such as “It's Beginning to Look a Lot Like Christmas,” “Have Yourself a Merry Little Christmas,” and “Santa Claus Is Coming to Town.” The album became a holiday favourite and helped make Bublé a regular part of the Christmas season for many families.
Bublé has also recorded several popular duets, including “Baby, It's Cold Outside” with Canadian singer Shania Twain, released on his 2007 album Let It Snow. The song is a playful Christmas-season duet originally written by Frank Loesser in 1944. Bublé's version introduced the classic to a new generation of listeners. Today, he is often associated with Christmas because his music returns to radio stations, shops, and homes every December.`,
    // songMeaning intentionally ABSENT — ratification 2026-09-16: Kyle dictates
    // his interpretation first; it gets pasted verbatim. Never AI-draft.
    lyricsIpa: [
      { line_index: 0, ipa_text: "aɪ ˈɹɪli kænt steɪ" },
      { line_index: 1, ipa_text: "ˈbeɪbi, ɪts koʊld ˌaʊtˈsaɪd" },
      { line_index: 2, ipa_text: "aɪv ɡɑt tə ɡoʊ əˈweɪ" },
      { line_index: 3, ipa_text: "ˈbeɪbi, ɪts koʊld ˌaʊtˈsaɪd" },
      { line_index: 4, ipa_text: "ðɪs ˈivnɪŋ hæz bɪn" },
      { line_index: 5, ipa_text: "bɪn ˈhoʊpɪŋ ðətʃud dɹɑp ɪn" },
      { line_index: 6, ipa_text: "soʊ ˈvɛɹi naɪs" },
      { line_index: 7, ipa_text: "aɪl hoʊld jʊɹ hændz, ðɛɹ dʒʌst laɪk aɪs" },
      { line_index: 8, ipa_text: "maɪ ˈmʌðɚ wɪl stɑɹt tə ˈwɜɹi" },
      { line_index: 9, ipa_text: "ˈbjutəfəl, wʌts jʊɹ ˈhɜɹi" },
      { line_index: 10, ipa_text: "maɪ ˈfɑðɚ wɪl bi ˈpeɪsɪŋ ðə flɔɹ" },
      { line_index: 11, ipa_text: "ˈlɪsən tə ðæt ˈfaɪɚpleɪs ɹɔɹ" },
      { line_index: 12, ipa_text: "soʊ ˈɹɪli aɪd ˈbɛtɚ ˈskɜɹi" },
      { line_index: 13, ipa_text: "ˈbjutəfəl, pliz doʊnt ˈhɜɹi" },
      { line_index: 14, ipa_text: "bʌt ˈmeɪbi dʒʌst ə ˈsoʊdə pɑp mɔɹ" },
      { line_index: 15, ipa_text: "aɪl pʊt səm ˈɹɛkɚdz ɑn waɪl aɪ pɔɹ" },
      { line_index: 16, ipa_text: "ðə ˈneɪbɚz maɪt θɪŋk" },
      { line_index: 17, ipa_text: "ˈbeɪbi, ɪts bæd aʊt ðɛɹ" },
      { line_index: 18, ipa_text: "seɪ, wʌz ðæt ə wɪŋk" },
      { line_index: 19, ipa_text: "noʊ kæbz tə bi hæd aʊt ðɛɹ" },
      { line_index: 20, ipa_text: "aɪ wɪʃ aɪ nu haʊ" },
      { line_index: 21, ipa_text: "jʊɹ aɪz ɑɹ laɪk ˈstɑɹlaɪt naʊ" },
      { line_index: 22, ipa_text: "tə bɹeɪk ðɪs spɛl" },
      { line_index: 23, ipa_text: "aɪl teɪk jʊɹ hæt, jʊɹ hɛɹ lʊks swɛl" },
      { line_index: 24, ipa_text: "aɪ ˈɔtə ɡɛt hoʊm fɚ ˈdɪnɚ" },
      { line_index: 25, ipa_text: "maɪnd ɪf aɪ muv ɪn ˈkloʊsɚ" },
      { line_index: 26, ipa_text: "soʊ ɪts taɪm fɚ mi tə kæstʃu əˈsaɪd" },
      { line_index: 27, ipa_text: "wʌts ðə sɛns ɪn ˈhɜɾɪŋ maɪ pɹaɪd" },
      { line_index: 28, ipa_text: "aɪ ˈɹɪli kænt steɪ" },
      { line_index: 29, ipa_text: "ˈbeɪbi, doʊnt hoʊld aʊt" },
      { line_index: 30, ipa_text: "ˈbeɪbi ɪts koʊld ˌaʊtˈsaɪd" },
      { line_index: 31, ipa_text: "jʊɹ ˈvɛɹi ˈpʊʃi, ju noʊ" },
      { line_index: 32, ipa_text: "aɪd laɪk tə θɪŋk əv ɪt əz ˌɑpɚˈtunɪstɪk" },
      { line_index: 33, ipa_text: "aɪ ˈsɪmpli mʌst ɡoʊ" },
      { line_index: 34, ipa_text: "ˈbeɪbi, ɪts koʊld ˌaʊtˈsaɪd" },
      { line_index: 35, ipa_text: "soʊ θæŋks fɚ ðə ʃoʊ" },
      { line_index: 36, ipa_text: "bʌt, ˈbeɪbi, ɪts koʊld ˌaʊtˈsaɪd" },
      { line_index: 37, ipa_text: "ðə ˈwɛlkəm hæz bɪn" },
      { line_index: 38, ipa_text: "haʊ ˈlʌki ðətʃu dɹɑpt ɪn" },
      { line_index: 39, ipa_text: "soʊ naɪs ənd wɔɹm" },
      { line_index: 40, ipa_text: "lʊk aʊt ðə ˈwɪndoʊ ət ðæt stɔɹm" },
      { line_index: 41, ipa_text: "maɪ ˈsɪstɚ wɪl bi səˈspɪʃəs" },
      { line_index: 42, ipa_text: "ɡɑʃ, jʊɹ lɪps lʊk dɪˈlɪʃəs" },
      { line_index: 43, ipa_text: "maɪ ˈbɹʌðɚ wɪl bi ðɛɹ ət ðə dɔɹ" },
      { line_index: 44, ipa_text: "weɪvz əˈpɑn ə ˈtɹɑpɪkəl ʃɔɹ" },
      { line_index: 45, ipa_text: "maɪ ˈmeɪdən ænts maɪnd ɪz ˈvɪʃəs" },
      { line_index: 46, ipa_text: "ɡɑʃ, jʊɹ lɪps ɑɹ dɪˈlɪʃəs" },
      { line_index: 47, ipa_text: "bʌt ˈmeɪbi dʒʌst əˈnʌðɚ dæns mɔɹ" },
      { line_index: 48, ipa_text: "ˈnɛvɚ sʌtʃ ə ˈblɪzɚd bɪˈfɔɹ" },
      { line_index: 49, ipa_text: "aɪv ɡɑt tə ɡɛt hoʊm" },
      { line_index: 50, ipa_text: "ˈbeɪbi, jul fɹiz aʊt ðɛɹ" },
      { line_index: 51, ipa_text: "seɪ, lɛnd mi jʊɹ koʊm" },
      { line_index: 52, ipa_text: "ɪts ʌp tə jʊɹ niz aʊt ðɛɹ" },
      { line_index: 53, ipa_text: "juv ˈɹɪli bɪn ɡɹænd" },
      { line_index: 54, ipa_text: "aɪ θɹɪl wɛn aɪ tʌtʃ jʊɹ hænd" },
      { line_index: 55, ipa_text: "bʌt doʊntʃu si" },
      { line_index: 56, ipa_text: "haʊ kæn ju du ðɪs θɪŋ tə mi" },
      { line_index: 57, ipa_text: "ðɛɹz baʊnd tə bi tɔk təˈmɑɹoʊ" },
      { line_index: 58, ipa_text: "θɪŋk əv maɪ ˈlaɪflɔŋ ˈsɑɹoʊ" },
      { line_index: 59, ipa_text: "ət list ðɛɹ wɪl bi ˈplɛnti ɪmˈplaɪd" },
      { line_index: 60, ipa_text: "ɪf ju ɡɑt nuˈmoʊnjə ənd daɪd" },
      { line_index: 61, ipa_text: "aɪ ˈɹɪli kænt steɪ" },
      { line_index: 62, ipa_text: "ɡɛt ˈoʊvɚ ðæt hoʊld aʊt" },
      { line_index: 63, ipa_text: "ˈbeɪbi ɪts koʊld" },
      { line_index: 64, ipa_text: "ˈbeɪbi ɪts koʊld ˌaʊtˈsaɪd" },
      { line_index: 65, ipa_text: "oʊˈkeɪ, faɪn, dʒʌst əˈnʌðɚ dɹɪŋk" },
      { line_index: 66, ipa_text: "ðæt tʊk ə lɑt əv kənˈvɪnsɪŋ" },
    ],
  },
];

function tokensOf(body: string): number {
  return body
    .split("\n")
    .filter((line) => line.trim() && !/^\*+\s*$/.test(line.trim()))
    .flatMap((line) => line.split(/\s+/).filter(Boolean)).length;
}

// Canonical JSON string: object keys sorted (Postgres jsonb does not preserve
// key order), arrays keep order, values compared deeply.
function canon(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(canon).join(",") + "]";
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return (
      "{" +
      Object.keys(record)
        .sort()
        .map((key) => JSON.stringify(key) + ":" + canon(record[key]))
        .join(",") +
      "}"
    );
  }
  return JSON.stringify(value ?? null);
}

async function seedSong(
  admin: ReturnType<typeof createAdminClient>,
  song: Song,
  force: boolean
) {
  const { data: existing } = await admin
    .from("stories")
    .select(
      "id, line_timestamps, body_text, lyric_blanks, artist_bio, song_meaning, youtube_url, lyrics_ipa"
    )
    .eq("slug", song.slug)
    .maybeSingle();

  if (existing?.id) {
    const { count, error: countError } = await admin
      .from("song_lyric_attempts")
      .select("id", { count: "exact", head: true })
      .eq("story_id", existing.id);

    if (countError) {
      throw new Error(
        `${song.slug}: no pude revisar song_lyric_attempts (${countError.message})`
      );
    }
    if ((count ?? 0) > 0) {
      throw new Error(
        `${song.slug}: ya hay respuestas de clase en song_lyric_attempts. ` +
          `Ni --force las borra. Cambia el slug o limpia esos intentos a mano.`
      );
    }
    // Visibility: when the DB row carries tap-aligned timestamps and this
    // seed entry defines none, say so. The upsert itself omits the column
    // (see the payload spread), so the data survives — this log proves it.
    const existingStamps = Array.isArray(existing?.line_timestamps)
      ? (existing.line_timestamps as unknown[]).length
      : 0;
    if (existingStamps > 0 && !song.lineTimestamps) {
      console.log(
        `${song.slug}: preserving ${existingStamps} existing line_timestamps (tap-align data — the seed never wipes them).`
      );
    }
    // Diff visibility: these columns are seed-owned. If the DB row has drifted
    // (e.g., Kyle edited in the Supabase Table Editor), say so BEFORE
    // overwriting so the operator can sync the SONGS entry back instead of
    // silently reverting his edits. Log-only; --force stays the conscious
    // overwrite switch.
    const diffs: string[] = [];
    if (existing.body_text !== song.body) diffs.push("body_text");
    if (canon(existing.lyric_blanks) !== canon(song.lyricBlanks))
      diffs.push("lyric_blanks");
    if ((existing.artist_bio ?? "") !== (song.artistBio ?? ""))
      diffs.push("artist_bio");
    if (song.songMeaning !== undefined && (existing.song_meaning ?? "") !== song.songMeaning)
      diffs.push("song_meaning");
    if ((existing.youtube_url ?? "") !== song.youtubeUrl)
      diffs.push("youtube_url");
    // Only flag IPA drift when the entry defines IPA; a draft living only in
    // the DB is legitimate (AI-drafted, Kyle-corrected in the editor).
    if (song.lyricsIpa !== undefined && canon(existing.lyrics_ipa) !== canon(song.lyricsIpa))
      diffs.push("lyrics_ipa");
    if (diffs.length > 0) {
      console.log(
        `${song.slug}: DB differs from the SONGS entry on ${diffs.join(", ")}. ` +
          `If you edited these in Supabase, sync scripts/seed-music.ts first. ` +
          `--force overwrites the DB on purpose.`
      );
    }
    if (!force) {
      console.log(
        `${song.slug} already exists. Upserting in place (lyrics, bio, meaning, IPA). ` +
          `Pass --force if you meant to overwrite on purpose.`
      );
    }
  }

  const { data: story, error } = await admin
    .from("stories")
    .upsert(
      {
        slug: song.slug,
        title: song.title,
        kind: "song",
        level: song.level,
        cefr: song.level === "pre-intermediate" ? "A2/B1" : "B1/B2",
        body_text: song.body,
        body_html: song.body,
        word_count: tokensOf(song.body),
        is_free: false,
        youtube_url: song.youtubeUrl,
        lyric_blanks: song.lyricBlanks,
        artist_bio: song.artistBio ?? null,
        // song_meaning + lyrics_ipa are PASTED/EDITED in Supabase (Kyle dictates
        // the meaning; the IPA is an AI draft he corrects in the editor). The
        // seed must NEVER overwrite them when its entry defines none — same
        // regression class as the 2026-09-16 line_timestamps wipe.
        ...(song.songMeaning !== undefined ? { song_meaning: song.songMeaning } : {}),
        ...(song.lyricsIpa !== undefined ? { lyrics_ipa: song.lyricsIpa } : {}),
        // line_timestamps is TAP-ALIGN-OWNED data (Kyle taps them in the tool,
        // pastes into Supabase). The seed must NEVER overwrite them: include the
        // column in the upsert only when the entry explicitly defines timestamps.
        // (Regression fixed 2026-09-16: a bare `?? null` here wiped Kyle's
        // tap-aligned karaoke JSON on every re-seed.)
        ...(song.lineTimestamps
          ? { line_timestamps: song.lineTimestamps }
          : {}),
      },
      { onConflict: "slug" }
    )
    .select("id")
    .maybeSingle();

  if (error || !story) {
    throw new Error(error?.message ?? `No pude guardar ${song.slug}`);
  }

  console.log(
    `Seeded ${song.slug} — ${song.title} (${song.artist}), ${tokensOf(
      song.body
    )} words, ${song.lyricBlanks.length} blanks` +
      `${song.artistBio ? ", bio" : ""}` +
      `${song.songMeaning ? ", meaning" : ""}` +
      `${song.lyricsIpa ? `, ${song.lyricsIpa.length} IPA lines` : ""}` +
      `${song.lineTimestamps ? ", timestamps" : ", no timestamps"}`
  );
  console.log(
    `Next: npx tsx scripts/annotate-story.ts --slug ${song.slug}  (~$0.01-0.02, 5-12 min)`
  );
}

async function main() {
  const admin = createAdminClient();
  const slugArgIdx = process.argv.indexOf("--slug");
  const slugArg = slugArgIdx >= 0 ? process.argv[slugArgIdx + 1] : null;
  const force = process.argv.includes("--force");

  const songs = slugArg
    ? SONGS.filter((s) => s.slug === slugArg)
    : SONGS;

  if (songs.length === 0) {
    console.error(`No song with slug "${slugArg}" in SONGS.`);
    process.exit(1);
  }

  for (const song of songs) {
    await seedSong(admin, song, force);
  }
}

// Direct-run guard: only seed when invoked as the main script
// (npx tsx scripts/seed-music.ts). Importing SONGS from another script
// must never touch the database.
if (process.argv[1]?.includes("seed-music")) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
