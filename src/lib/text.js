// What a person sees as one character can be several in code, such as a family or a flag
const CHARACTER =
  /\p{Regional_Indicator}{2}|.[\p{M}\p{Emoji_Modifier}\u{E0020}-\u{E007F}]*(?:\u200D.[\p{M}\p{Emoji_Modifier}]*)*/gsu;

export const charactersOf = (text) => text.match(CHARACTER) ?? [];
