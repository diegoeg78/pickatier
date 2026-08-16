import type { Topic } from './types';

export const TOPICS: Topic[] = [
  {
    id: 'movies',
    name: 'Movies',
    subtopics: [
      { id: 'movies-scifi', name: 'Sci-Fi' },
      { id: 'movies-comedy', name: 'Comedy' },
    ],
    items: {
      'movies-scifi': [
        { id: 'movies-scifi-1', text: 'Blade Runner' },
        { id: 'movies-scifi-2', text: 'The Matrix' },
        { id: 'movies-scifi-3', text: 'Interstellar' },
        { id: 'movies-scifi-4', text: 'Alien' },
        { id: 'movies-scifi-5', text: 'Arrival' },
      ],
      'movies-comedy': [
        { id: 'movies-comedy-1', text: 'Superbad' },
        { id: 'movies-comedy-2', text: 'Bridesmaids' },
        { id: 'movies-comedy-3', text: 'Anchorman' },
        { id: 'movies-comedy-4', text: 'Groundhog Day' },
        { id: 'movies-comedy-5', text: 'The Grand Budapest Hotel' },
      ],
    },
  },
  {
    id: 'video-games',
    name: 'Video Games',
    subtopics: [
      { id: 'video-games-rpgs', name: 'RPGs' },
      { id: 'video-games-shooters', name: 'Shooters' },
    ],
    items: {
      'video-games-rpgs': [
        { id: 'video-games-rpgs-1', text: 'The Witcher 3' },
        { id: 'video-games-rpgs-2', text: 'Elden Ring' },
        { id: 'video-games-rpgs-3', text: 'Persona 5' },
        { id: 'video-games-rpgs-4', text: "Baldur's Gate 3" },
        { id: 'video-games-rpgs-5', text: 'Chrono Trigger' },
      ],
      'video-games-shooters': [
        { id: 'video-games-shooters-1', text: 'Halo 3' },
        { id: 'video-games-shooters-2', text: 'Half-Life 2' },
        { id: 'video-games-shooters-3', text: 'Doom Eternal' },
        { id: 'video-games-shooters-4', text: 'Overwatch' },
        { id: 'video-games-shooters-5', text: 'Portal 2' },
      ],
    },
  },
  {
    id: 'music',
    name: 'Music',
    subtopics: [
      { id: 'music-rock-bands', name: 'Rock Bands' },
      { id: 'music-pop-artists', name: 'Pop Artists' },
    ],
    items: {
      'music-rock-bands': [
        { id: 'music-rock-bands-1', text: 'Led Zeppelin' },
        { id: 'music-rock-bands-2', text: 'Queen' },
        { id: 'music-rock-bands-3', text: 'Pink Floyd' },
        { id: 'music-rock-bands-4', text: 'Radiohead' },
        { id: 'music-rock-bands-5', text: 'Nirvana' },
      ],
      'music-pop-artists': [
        { id: 'music-pop-artists-1', text: 'Michael Jackson' },
        { id: 'music-pop-artists-2', text: 'Beyoncé' },
        { id: 'music-pop-artists-3', text: 'Taylor Swift' },
        { id: 'music-pop-artists-4', text: 'Prince' },
        { id: 'music-pop-artists-5', text: 'Madonna' },
      ],
    },
  },
  {
    id: 'food',
    name: 'Food',
    subtopics: [
      { id: 'food-fast-food', name: 'Fast Food Chains' },
      { id: 'food-desserts', name: 'Desserts' },
    ],
    items: {
      'food-fast-food': [
        { id: 'food-fast-food-1', text: 'In-N-Out' },
        { id: 'food-fast-food-2', text: 'Chick-fil-A' },
        { id: 'food-fast-food-3', text: 'Five Guys' },
        { id: 'food-fast-food-4', text: 'Shake Shack' },
        { id: 'food-fast-food-5', text: 'Whataburger' },
      ],
      'food-desserts': [
        { id: 'food-desserts-1', text: 'Tiramisu' },
        { id: 'food-desserts-2', text: 'Cheesecake' },
        { id: 'food-desserts-3', text: 'Baklava' },
        { id: 'food-desserts-4', text: 'Crème Brûlée' },
        { id: 'food-desserts-5', text: 'Churros' },
      ],
    },
  },
  {
    id: 'sports',
    name: 'Sports',
    subtopics: [
      { id: 'sports-team', name: 'Team Sports' },
      { id: 'sports-olympic', name: 'Olympic Sports' },
    ],
    items: {
      'sports-team': [
        { id: 'sports-team-1', text: 'Basketball' },
        { id: 'sports-team-2', text: 'Soccer' },
        { id: 'sports-team-3', text: 'Football' },
        { id: 'sports-team-4', text: 'Hockey' },
        { id: 'sports-team-5', text: 'Volleyball' },
      ],
      'sports-olympic': [
        { id: 'sports-olympic-1', text: 'Gymnastics' },
        { id: 'sports-olympic-2', text: 'Swimming' },
        { id: 'sports-olympic-3', text: 'Track & Field' },
        { id: 'sports-olympic-4', text: 'Diving' },
        { id: 'sports-olympic-5', text: 'Fencing' },
      ],
    },
  },
];

export function getTopic(topicId: string): Topic | undefined {
  return TOPICS.find((t) => t.id === topicId);
}
