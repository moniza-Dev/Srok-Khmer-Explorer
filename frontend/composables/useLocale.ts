// The English text is the key. Anything without a Khmer entry stays in English.
const KM: Record<string, string> = {
  // Navbar
  Home: 'ទំព័រដើម', Map: 'ផែនទី', 'Interactive Map': 'ផែនទីអន្តរកម្ម', Planner: 'រៀបគម្រោង',
  'Budget Planner': 'រៀបគម្រោងថវិកា', Safety: 'សុវត្ថិភាព', Saved: 'បានរក្សាទុក', 'Saved ♥': 'បានរក្សាទុក ♥',
  Trips: 'ដំណើរកម្សាន្ត', 'My Trips': 'ដំណើរកម្សាន្តរបស់ខ្ញុំ', Admin: 'អ្នកគ្រប់គ្រង',
  'Log in': 'ចូលគណនី', 'Log out': 'ចាកចេញ', 'Sign up': 'ចុះឈ្មោះ',
  'Khmer phrasebook': 'ឃ្លាភាសាខ្មែរ', 'Khmer Phrasebook': 'ឃ្លាភាសាខ្មែរ',
  'Your guide to places to visit, fun activities and local food across Cambodia.': 'មគ្គុទ្ទេសក៍ទៅកាន់កន្លែងទេសចរណ៍ សកម្មភាពសប្បាយៗ និងម្ហូបក្នុងស្រុកទូទាំងកម្ពុជា។',
  // Hero
  'Into the': 'ចូលទៅកាន់', 'temple kingdom': 'នគរប្រាសាទ', 'Where rivers': 'ទីដែលទន្លេ', 'meet the city': 'ជួបទីក្រុង',
  'Pepper, crab &': 'ម្រេច ក្ដាម និង', 'river sunsets': 'ថ្ងៃលិចមាត់ទន្លេ', 'Island time,': 'ជីវិតលើកោះ', 'turquoise water': 'ទឹកសមុទ្រពណ៌ខៀវ',
  'Slow rides &': 'ជិះលេងយឺតៗ និង', 'bamboo trains': 'ឡូរី', 'misty highlands': 'ខ្ពង់រាបពោរពេញដោយអ័ព្ទ',
  'Your guide to': 'មគ្គុទ្ទេសក៍របស់អ្នកទៅកាន់', Cambodia: 'ប្រទេសកម្ពុជា', Discover: 'ស្វែងយល់ពី', Explore: 'ស្វែងយល់',
  'Where to?': 'ទៅណា?', Anything: 'អ្វីក៏បាន', 'Any budget': 'ថវិកាណាក៏បាន', 'Places to visit': 'កន្លែងទេសចរណ៍',
  'Things to do': 'សកម្មភាព', 'Local food': 'ម្ហូបក្នុងស្រុក', Budget: 'សន្សំសំចៃ', Comfort: 'មធ្យម', Premium: 'ប្រណីត',
  Search: 'ស្វែងរក', 'Choose a province': 'ជ្រើសរើសខេត្ត', 'What are you looking for?': 'អ្នកកំពុងរកអ្វី?',
  Soon: 'ឆាប់ៗ', 'Now showing': 'កំពុងបង្ហាញ', 'Best time': 'ពេលល្អបំផុត', sights: 'កន្លែង', dishes: 'មុខម្ហូប',
  // Homepage
  Provinces: 'ខេត្ត', 'Sights & activities': 'កន្លែង និងសកម្មភាព', 'Local dishes': 'ម្ហូបក្នុងស្រុក', 'KHR = 1 USD': 'រៀល = ១ ដុល្លារ',
  'Looking around Cambodia...': 'កំពុងស្វែងរកទូទាំងកម្ពុជា...', matches: 'លទ្ធផល', 'Clear search': 'សម្អាតការស្វែងរក',
  'Places & activities': 'កន្លែង និងសកម្មភាព', 'Where to next?': 'ទៅណាបន្ទាប់?',
  'Tap a pin to explore a province.': 'ចុចលើសញ្ញាណាមួយ ដើម្បីស្វែងយល់ពីខេត្ត។', 'Explore Province': 'ស្វែងយល់ពីខេត្ត',
  'Browse all provinces': 'មើលខេត្តទាំងអស់', 'Where will you start?': 'តើអ្នកនឹងចាប់ផ្ដើមពីណា?',
  'View them on the map': 'មើលលើផែនទី', 'Search for a province...': 'ស្វែងរកខេត្ត...', 'Show fewer': 'បង្ហាញតិចជាងនេះ',
  'View all provinces': 'មើលខេត្តទាំងអស់', All: 'ទាំងអស់', Northwest: 'ពាយ័ព្យ', Central: 'កណ្ដាល',
  'South Coast': 'ឆ្នេរខាងត្បូង', 'Gulf Islands': 'កោះក្នុងឈូងសមុទ្រ', Northeast: 'ឦសាន',
  'Tell us your budget. We will shape the trip.': 'ប្រាប់ពីថវិការបស់អ្នក យើងនឹងរៀបចំដំណើរកម្សាន្តជូន។',
  'Eat like a local': 'ញ៉ាំដូចអ្នកស្រុក', 'Open the phrasebook': 'បើកសៀវភៅឃ្លា', 'Browse must-eat dishes': 'មើលម្ហូបដែលត្រូវសាក',
  'Temple country, river towns, island beaches and misty highlands - every province includes a curated map, budget tiers and local food.': 'តំបន់ប្រាសាទ ទីក្រុងមាត់ទន្លេ ឆ្នេរកោះ និងខ្ពង់រាប។ ខេត្តនីមួយៗមានផែនទី កម្រិតថវិកា និងម្ហូបក្នុងស្រុក។',
  'Enter a total budget and trip length. We calculate a daily USD and riel allowance, classify your travel style, split the money 40/35/25 and pull real places, activities and dishes that fit.': 'បញ្ចូលថវិកាសរុប និងរយៈពេលធ្វើដំណើរ។ យើងគណនាថវិកាប្រចាំថ្ងៃជាដុល្លារ និងរៀល កំណត់រចនាប័ទ្មធ្វើដំណើរ បែងចែកប្រាក់ 40/35/25 ហើយជ្រើសរើសកន្លែង សកម្មភាព និងម្ហូបដែលសមស្រប។',
  'Hotel reserve handled per tier': 'ថ្លៃសណ្ឋាគារគិតតាមកម្រិតថវិកា',
  '1 USD = 4,000 KHR at a glance': 'មើលភ្លាមដឹង ១ ដុល្លារ = ៤,០០០ រៀល',
  'Save the plan, export it as a PDF': 'រក្សាទុកគម្រោង និងទាញយកជា PDF',
  'Open the show-to-vendor phrasebook for Khmer script, English and a pronunciation guide - no spicy, no MSG, one more plate, the bill, and the polite basics.': 'បើកសៀវភៅឃ្លាដើម្បីបង្ហាញអ្នកលក់៖ អក្សរខ្មែរ ភាសាអង់គ្លេស និងរបៀបបញ្ចេញសំឡេង ដូចជា មិនហឹរ មិនដាក់ប៊ីចេង សុំមួយចានទៀត គិតលុយ និងពាក្យគួរសម។',
  'means delicious. Use it a lot.': 'ជាពាក្យសរសើរម្ហូប។ ប្រើវាឱ្យបានញឹកញាប់។',
  'Nothing matched yet': 'រកមិនឃើញលទ្ធផលទេ',
  'activities': 'សកម្មភាព',
  'Discover places, local food and activities across Cambodia, planned around your budget.': 'ស្វែងរកកន្លែង ម្ហូប និងសកម្មភាពទូទាំងកម្ពុជា តាមថវិការបស់អ្នក។',
  'Interactive map': 'ផែនទីអន្តរកម្ម',
  'Featured provinces': 'ខេត្តលេចធ្លោ',
  'Local food guide': 'មគ្គុទ្ទេសក៍ម្ហូប',
  'Plan': 'រៀបគម្រោង',
  'Trip budget planner': 'រៀបគម្រោងថវិកា',
  'My trips & offline PDF': 'ដំណើររបស់ខ្ញុំ និង PDF',
  'Travel safety & emergency': 'សុវត្ថិភាព និងសង្គ្រោះបន្ទាន់',
  'Create an account': 'បង្កើតគណនី',
  'Contact Us': 'ទំនាក់ទំនង',
  'Follow Us': 'តាមដានយើង',
  'Crafted for slow travel in the Kingdom of Wonder.': 'បង្កើតឡើងសម្រាប់ការដើរលេងស្រួលៗក្នុងព្រះរាជាណាចក្រអច្ឆរិយៈ។',
  'Prices are indicative. Always confirm locally.': 'តម្លៃគ្រាន់តែជាការប៉ាន់ស្មាន។ សូមសួរបញ្ជាក់នៅទីកន្លែង។',
};

export function useLocale() {
  const lang = useCookie<'en' | 'km'>('lang', { default: () => 'en', maxAge: 60 * 60 * 24 * 365 });
  const t = (text: string) => (lang.value === 'km' ? (KM[text] ?? text) : text);
  const toggleLang = () => {
    lang.value = lang.value === 'km' ? 'en' : 'km';
  };
  return { lang, t, toggleLang };
}
