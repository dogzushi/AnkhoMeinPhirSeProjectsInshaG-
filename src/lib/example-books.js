// Shown only until Firebase is connected, so you can see the shelf working.
const day = 24 * 60 * 60 * 1000;
const examples = [
  [64, 'Example: chess game', "I don't know how to check for checkmate yet.", 'I want one game that is fully mine.'],
  [47, 'Example: portfolio', 'I keep waiting until I have more finished work.', 'I need one link I can send people.'],
  [34, 'Example: short film', 'I have the idea but no script.', 'My friends are free during the break.'],
  [23, 'Example: budget tracker', 'I have not picked which numbers matter.', 'I never know where the month went.'],
  [15, 'Example: podcast', 'I am nervous about hearing my own voice.', 'I talk about these things all day anyway.'],
  [8, 'Example: desk lamp', 'I have never cut wood straight.', 'The old lamp flickers.'],
  [3, 'Example: quiz maker', 'Exams first.', 'It would help me study.'],
  [1, 'Example: synthesizer', 'I need to read about sound waves.', 'It mixes code and music.']
];
export const exampleBooks = examples.map(([days, name, notYet, why], i) =>
  ({ id: 'example-' + i, look: i, shelf: 'waiting', at: Date.now() - days * day - i * 47 * 60 * 1000, name, notYet, why }));
