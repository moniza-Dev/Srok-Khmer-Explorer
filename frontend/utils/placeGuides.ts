// Detail for the photo popup. Hand-written entries are keyed by the exact place name;
// every other place gets general tips based on its type.
// Check the facts before publishing.
type Guide = { why: string; todo: string[] };

const g = (why: string, ...todo: string[]): Guide => ({ why, todo });

const custom: Record<string, Guide> = {
  'Bamboo Train (Norry)': g('A fun ride on a simple bamboo platform that rolls along old rails through the countryside.', 'Ride past rice fields and villages.', 'Watch how the carts are lifted off the track to let others pass.', 'Go in the late afternoon when it is cooler.'),
  'Phnom Sampov Bat Caves': g('A hill with countryside views, caves with a sad history, and huge numbers of bats flying out at dusk.', 'Climb or ride up for the view.', 'Visit the memorial caves quietly and respectfully.', 'Wait below around sunset to watch the bats leave.'),
  'Rice Paper & Rice Wine Village': g('See how local families make everyday Cambodian foods by hand.', 'Watch rice paper being steamed and dried.', 'See how rice wine is distilled and taste a little.', 'Buy something directly from the makers.'),
  'Phare Circus': g('An energetic show by young Cambodian performers that supports arts education.', 'Watch acrobatics, music and storytelling.', 'Book ahead in the busy season.', 'Look through the artwork and gifts.'),
  'Wat Banan': g('A hilltop temple with old towers and wide views, reached by a long staircase.', 'Climb the steps slowly and bring water.', 'Explore the five towers.', 'Enjoy the view over the countryside.'),
  'Wat Ek Phnom': g('An atmospheric old temple ruin beside a modern pagoda, a short trip from Battambang city.', 'Look for the carved lintels.', 'Visit the pagoda next door.', 'Cycle or take a tuk-tuk through the villages.'),
  'Banteay Chhmar Temple': {
    why: 'A huge, quiet temple from the time of Jayavarman VII, where you can explore carved galleries and fallen stones with far fewer visitors than at Angkor.',
    todo: [
      'Find the many-armed Avalokiteshvara carvings on the western wall.',
      'Walk among the tumbled towers with a local guide.',
      'Stay overnight in a community-run village homestay.'
    ]
  },
  'Ang Trapeang Thmor Crane Sanctuary': {
    why: 'One of the places in Cambodia to see sarus cranes, the tall red-headed birds that gather here in the dry season.',
    todo: [
      'Watch the cranes early in the morning or near sunset.',
      'Bring binoculars and keep a respectful distance.',
      'Photograph the reservoir and its other water birds.'
    ]
  },
  'Banteay Top Temple': {
    why: 'Tall, weathered towers in open countryside make a peaceful stop near Banteay Chhmar.',
    todo: [
      'Visit together with Banteay Chhmar on the same trip.',
      'Photograph the towers in the late afternoon light.',
      'Enjoy the quiet rural surroundings.'
    ]
  },
  'Sisophon Town Market': {
    why: 'A good place to see everyday life in the provincial capital.',
    todo: [
      'Try local snacks and seasonal fruit.',
      'Practise a few Khmer phrases with the sellers.',
      'Pick up supplies before heading to the temples.'
    ]
  },
  'Banteay Chhmar Village Cycling Tour': {
    why: 'Cycling is a slow, easy way to see village life around the temple and support local families.',
    todo: [
      'Ride through the rice fields and village lanes.',
      'Stop at the temple moat and nearby ruins.',
      'Ask your guide about local crafts and farming.'
    ]
  }
};

// Checked in order against the place name first, then its description.
const byType: [RegExp, Guide][] = [
  [/genocide|killing|memorial|tuol sleng|choeung/i, g('An important place for understanding Cambodia\'s history and remembering those who died.', 'Take time to read the displays or hire a guide.', 'Dress modestly and keep your voice low.', 'Ask before taking photos.')],
  [/museum|cent(er|re)\b/i, g('A good way to learn the story behind what you see around the province.', 'Allow time for the main exhibits.', 'Ask whether a guide is available.', 'Check opening hours before you go.')],
  [/cycl|bike|tour\b|trek|hik/i, g('A closer, slower look at local life and scenery.', 'Go with a local guide.', 'Bring water, sun protection and comfortable shoes.', 'Start early to avoid the heat.')],
  [/cooking|class|workshop|weaving|pottery|craft|silk/i, g('A hands-on way to learn a local skill from the people who practise it.', 'Watch the process and try it yourself.', 'Ask about the materials or ingredients.', 'Support the makers by buying directly.')],
  [/market/i, g('A lively place to see everyday life.', 'Try local snacks and fruit.', 'Practise a few Khmer phrases.', 'Carry small notes and bargain politely.')],
  [/waterfall|rapids/i, g('A refreshing break in nature, usually at its best in or just after the rainy season.', 'Picnic near the water.', 'Swim only where locals say it is safe.', 'Watch out for slippery rocks and take your litter home.')],
  [/beach|island|koh\b|snorkel|diving/i, g('A relaxed place to enjoy the coast or the water.', 'Swim or walk along the shore.', 'Try fresh local food.', 'Check boat times and sea conditions.')],
  [/temple|\bwat\b|prasat|pagoda|angkor|stupa/i, g('A chance to see Cambodian history, faith and architecture up close.', 'Look for carvings and details.', 'Cover shoulders and knees.', 'Visit early or late for softer light and less heat.')],
  [/village|community|homestay|farm|plantation/i, g('A way to meet local people and support their livelihoods.', 'Take a walk with a local guide.', 'Ask about farming and daily life.', 'Ask before photographing people.')],
  [/wildlife|forest|park|sanctuary|bird|dolphin|elephant|jungle/i, g('A place to enjoy Cambodia\'s nature and wildlife.', 'Go with a guide in the early morning.', 'Bring binoculars and insect repellent.', 'Keep your distance and do not feed animals.')],
  [/lake|river|boat|cruise|reservoir|floating/i, g('Scenic waterside views and a look at life on the water.', 'Take a boat ride with a local operator.', 'Watch the sunset.', 'Bring a hat and sunscreen.')],
  [/phnom\b|mountain|hill|viewpoint|cave/i, g('Good views and a change from the flat lowlands.', 'Walk up in the cooler hours.', 'Wear shoes with good grip.', 'Bring water and a torch for any caves.')],
];

const fallback = g('A worthwhile stop for getting to know the province.', 'Explore at an easy pace.', 'Ask locals what not to miss.', 'Check access and prices before you go.');

export function getPlaceGuide(place: { name: string; description?: string | null }): Guide {
  return (
    custom[place.name] ??
    (byType.find(([re]) => re.test(place.name)) ?? byType.find(([re]) => re.test(place.description ?? '')))?.[1] ??
    fallback
  );
}