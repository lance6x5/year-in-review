// Example gallery on the landing page. All names and numbers are fictional.
import { newCard } from './templates.js';

export const SAMPLES = [
  newCard('reading', { name: 'Maya', theme: 'scrapbook', format: 'square', wordOfYear: 'Curious' }),
  newCard('fitness', {
    name: 'Jordan',
    theme: 'neon',
    format: 'square',
    values: { unit: 'km', distance: '1024', workouts: '203', longest: '21.1', pace: '4:58 /km', streak: '62' }
  }),
  newCard('travel', { name: 'Priya', theme: 'paper', format: 'square' }),
  newCard('family', { name: 'The Riveras', theme: 'winter', format: 'square', wordOfYear: 'Together' }),
  newCard('career', { name: 'Sam', theme: 'mono', format: 'square' }),
  newCard('hobby', { name: 'Lee', theme: 'retro', format: 'square' }),
  newCard('career', { name: 'Kai', theme: 'aurora', format: 'square', wordOfYear: 'Bold' }),
  newCard('custom', {
    name: 'Noor',
    theme: 'tide',
    format: 'square',
    custom: [
      { label: 'Ocean swims', value: '58' },
      { label: 'Plants kept alive', value: '17' },
      { label: 'Pancake Sundays', value: '44' },
      { label: 'New language', value: 'Portuguese (A2!)' }
    ]
  })
];
