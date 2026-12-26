// Extra detail for the photo popup, keyed by the exact place name in the database.
// Check the facts before publishing, and add an entry for each new place.
export const placeGuides: Record<string, { why: string; todo: string[] }> = {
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