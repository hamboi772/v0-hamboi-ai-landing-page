// Verified publisher/author and public resource pages. These are recommendations,
// not copies of books, clinical advice, or endorsements by the named authors.
export interface ReadingResource {
  id: string
  title: string
  author: string
  description: string
  category: string
  link: string
  color: string
  kind: "book" | "guide"
}

export const readingResources: ReadingResource[] = [
  {
    "id": "mani-resource-centre",
    "title": "MANI Resource Centre",
    "author": "Mentally Aware Nigeria Initiative",
    "description": "Nigerian mental health information, self-care toolkits and published support contacts.",
    "category": "Nigeria • Free resources",
    "link": "https://mentallyaware.org/resource-centre/",
    "color": "from-green-500 to-emerald-500",
    "kind": "guide"
  },
  {
    "id": "unicef-adolescent-hub",
    "title": "Adolescent Mental Health Hub",
    "author": "UNICEF",
    "description": "Resources for young people on emotions, stress, relationships and asking for support.",
    "category": "Youth • Free resources",
    "link": "https://www.unicef.org/adolescentmentalhealthhub/resources/adolescents",
    "color": "from-purple-500 to-pink-500",
    "kind": "guide"
  },
  {
    "id": "who-stress-guide",
    "title": "Doing What Matters in Times of Stress",
    "author": "World Health Organization",
    "description": "An illustrated guide with practical coping skills for everyday stress.",
    "category": "Stress • Free guide",
    "link": "https://www.who.int/publications/i/item/9789240003927",
    "color": "from-blue-500 to-cyan-500",
    "kind": "guide"
  },
  {
    "id": "unicef-nigeria-teen-support",
    "title": "Things you can do to support your adolescent’s mental health",
    "author": "UNICEF Nigeria",
    "description": "Ideas for parents and guardians to listen, check in and support teenagers.",
    "category": "Nigeria • Free guide",
    "link": "https://www.unicef.org/nigeria/stories/things-you-can-do-support-your-adolescents-mental-health",
    "color": "from-teal-500 to-cyan-500",
    "kind": "guide"
  },
  {
    "id": "who-adolescent-mental-health",
    "title": "Mental Health of Adolescents",
    "author": "World Health Organization",
    "description": "A fact sheet on adolescent mental health, risks, protective factors and available care.",
    "category": "Education • Free fact sheet",
    "link": "https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health",
    "color": "from-indigo-500 to-blue-500",
    "kind": "guide"
  },
  {
    "id": "the-happiness-trap",
    "title": "The Happiness Trap",
    "author": "Russ Harris",
    "description": "An introduction to acceptance and commitment therapy and responding to difficult feelings.",
    "category": "Anxiety & Stress",
    "link": "https://www.shambhala.com/products/happiness-trap-second-edition-how-to-stop-struggling-and-start-living",
    "color": "from-blue-500 to-cyan-500",
    "kind": "book"
  },
  {
    "id": "feeling-good",
    "title": "Feeling Good: The New Mood Therapy",
    "author": "David D. Burns",
    "description": "An introduction to cognitive behavioural approaches to thoughts and mood.",
    "category": "Mood & Thinking",
    "link": "https://feelinggood.com/books/",
    "color": "from-amber-500 to-orange-500",
    "kind": "book"
  },
  {
    "id": "the-anxiety-and-phobia-workbook",
    "title": "The Anxiety and Phobia Workbook",
    "author": "Edmund J. Bourne",
    "description": "A workbook for learning about anxiety and exploring coping techniques, ideally with professional support when needed.",
    "category": "Anxiety",
    "link": "https://www.newharbinger.com/9781648485572/the-anxiety-and-phobia-workbook/",
    "color": "from-violet-500 to-purple-500",
    "kind": "book"
  },
  {
    "id": "mindfulness-for-beginners",
    "title": "Mindfulness for Beginners",
    "author": "Jon Kabat-Zinn",
    "description": "An introduction to paying attention to the present moment in everyday life.",
    "category": "Mindfulness",
    "link": "https://www.soundstrue.com/products/mindfulness-for-beginners",
    "color": "from-blue-500 to-indigo-500",
    "kind": "book"
  },
  {
    "id": "self-compassion",
    "title": "Self-Compassion",
    "author": "Kristin Neff",
    "description": "A book about responding to your own difficulties with kindness rather than harsh judgment.",
    "category": "Self-Care",
    "link": "https://www.hachette.co.uk/titles/kristin-neff-2/self-compassion/9781444738179/",
    "color": "from-pink-500 to-rose-500",
    "kind": "book"
  }
]

export function getReadingResource(id: string): ReadingResource | undefined {
  return readingResources.find((item) => item.id === id)
}
