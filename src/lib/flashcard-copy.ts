// Flashcard student copy. The Lab, Herramientas, and the word sheet must say
// the same thing, so every surface reads from here.

export const FLASHCARD_INVITATION =
  "Todavía no tienes tarjetas. En una lección, toca + en una palabra que no sepas. Si aparece un error en tus respuestas, la tarjeta llega sola.";

export const FLASHCARD_PLUS_CALLOUT =
  "El + guarda esta palabra y la frase donde aparece. Luego la practicas en el laboratorio.";

export const FLASHCARD_GRADUATED = "Ya la dominas.";

export const FLASHCARD_SIGNED_OUT = "Entra para ver tus tarjetas.";

export function cardCountLine(collectionCount: number, learningCount: number): string {
  return `Tarjetas dominadas: ${collectionCount} · Aprendiendo: ${learningCount}`;
}

export function hasNoCards(collectionCount: number, learningCount: number): boolean {
  return collectionCount === 0 && learningCount === 0;
}
