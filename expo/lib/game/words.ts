// Same rules as the website: dictionary lookup for words of 3+ letters, and never more than four
// consonants in a row among the letters dealt.
const validated = new Set<string>();

export async function isValidWord(word: string): Promise<boolean> {
  const normalized = word.toLowerCase();
  if (validated.has(normalized)) return true;
  if (normalized.length < 3) return false;
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(normalized)}`);
    if (response.status === 200) {
      validated.add(normalized);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

const VOWELS = new Set(["A", "E", "I", "O", "U"]);
const LETTERS = "EEEEAAAAIIIIOOOONNNNSSSSRRRRTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ";
const FORCED_VOWELS = "AEEIIIOOUU";
let lastFour: string[] = [];

function pick(source: string): string {
  return source.charAt(Math.floor(Math.random() * source.length));
}

export function getRandomLetter(): string {
  const consonants = lastFour.filter((letter) => !VOWELS.has(letter)).length;
  const letter = consonants >= 4 ? pick(FORCED_VOWELS) : pick(LETTERS);
  lastFour = [...lastFour, letter].slice(-4);
  return letter;
}
