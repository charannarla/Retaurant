export const CUISINES = [
  'All',
  'Indian',
  'Italian',
  'Chinese',
  'Japanese',
  'Mexican',
  'American',
  'Mediterranean',
];

export const MEAL_TIMES = ['All Day', 'Breakfast', 'Lunch', 'Snacks', 'Dinner'];

export const MENU_ITEMS = [
  {
    id: 'ind-1',
    name: 'Butter Chicken Royale',
    cuisine: 'Indian',
    meal: 'Dinner',
    diet: 'Non-Veg',
    price: 16.5,
    prepTime: '18 min',
    popular: true,
    description:
      'Char-grilled chicken simmered in a velvety heirloom tomato, butter, and aromatic fenugreek gravy with garlic naan.',
    image:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ind-2',
    name: 'Masala Dosa Crisp',
    cuisine: 'Indian',
    meal: 'Breakfast',
    diet: 'Veg',
    price: 11.0,
    prepTime: '12 min',
    popular: true,
    description:
      'Golden fermented rice crepe filled with spiced potato masala, served with coconut chutney and steaming sambar.',
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ind-3',
    name: 'Paneer Tikka Platter',
    cuisine: 'Indian',
    meal: 'Snacks',
    diet: 'Veg',
    price: 13.5,
    prepTime: '14 min',
    popular: false,
    description:
      'Smoky tandoor-roasted cottage cheese cubes marinated in yogurt, Kashmiri chili, and roasted cumin.',
    image:
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ita-1',
    name: 'Truffle Margherita Pizza',
    cuisine: 'Italian',
    meal: 'Dinner',
    diet: 'Veg',
    price: 17.0,
    prepTime: '15 min',
    popular: true,
    description:
      'Wood-fired sourdough crust topped with San Marzano tomatoes, fresh buffalo mozzarella, basil, and truffle oil.',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ita-2',
    name: 'Creamy Wild Mushroom Pasta',
    cuisine: 'Italian',
    meal: 'Lunch',
    diet: 'Veg',
    price: 15.5,
    prepTime: '14 min',
    popular: false,
    description:
      'Fresh tagliatelle tossed with sautéed cremini mushrooms, roasted garlic, thyme, and aged Parmigiano-Reggiano.',
    image:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'chi-1',
    name: 'Szechuan Hakka Noodles',
    cuisine: 'Chinese',
    meal: 'Lunch',
    diet: 'Veg',
    price: 13.0,
    prepTime: '11 min',
    popular: true,
    description:
      'Wok-tossed noodles with crisp bell peppers, scallions, garlic chili oil, and toasted sesame crunch.',
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'chi-2',
    name: 'Crispy Honey Chili Dumplings',
    cuisine: 'Chinese',
    meal: 'Snacks',
    diet: 'Veg',
    price: 11.5,
    prepTime: '10 min',
    popular: false,
    description:
      'Hand-folded pan-seared dumplings glazed in sweet soy, toasted garlic, and gentle red chili heat.',
    image:
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'jpn-1',
    name: 'Chef Signature Ramen Bowl',
    cuisine: 'Japanese',
    meal: 'Dinner',
    diet: 'Non-Veg',
    price: 18.0,
    prepTime: '16 min',
    popular: true,
    description:
      'Rich slow-simmered miso broth with springy ramen noodles, soft-boiled ajitama egg, nori, and charred scallions.',
    image:
      'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'jpn-2',
    name: 'Dragon Sushi Platter',
    cuisine: 'Japanese',
    meal: 'Lunch',
    diet: 'Non-Veg',
    price: 21.0,
    prepTime: '14 min',
    popular: true,
    description:
      'Eight-piece artisan roll with tempura crisp, fresh avocado, salmon, unagi drizzle, and pickled ginger.',
    image:
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mex-1',
    name: 'Street-Style Birria Tacos',
    cuisine: 'Mexican',
    meal: 'Snacks',
    diet: 'Non-Veg',
    price: 14.5,
    prepTime: '12 min',
    popular: true,
    description:
      'Three charred corn tortillas packed with slow-braised spiced fillings, melted cheese, cilantro, and dipping consommé.',
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mex-2',
    name: 'Avocado Chipotle Burrito Bowl',
    cuisine: 'Mexican',
    meal: 'Lunch',
    diet: 'Veg',
    price: 13.75,
    prepTime: '10 min',
    popular: false,
    description:
      'Cilantro-lime rice, black beans, roasted corn salsa, smashed avocado, pickled onions, and smoky chipotle crema.',
    image:
      'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ame-1',
    name: 'Classic Brioche Smash Burger',
    cuisine: 'American',
    meal: 'Lunch',
    diet: 'Non-Veg',
    price: 15.0,
    prepTime: '13 min',
    popular: true,
    description:
      'Double seared patties, aged cheddar, caramelized onions, house pickles, and smoky sauce with herb fries.',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ame-2',
    name: 'Berry Brioche Breakfast Stack',
    cuisine: 'American',
    meal: 'Breakfast',
    diet: 'Veg',
    price: 12.0,
    prepTime: '10 min',
    popular: false,
    description:
      'Fluffy buttermilk pancakes layered with fresh seasonal berries, whipped vanilla cream, and warm maple syrup.',
    image:
      'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'med-1',
    name: 'Mediterranean Mezze & Grill',
    cuisine: 'Mediterranean',
    meal: 'Dinner',
    diet: 'Veg',
    price: 16.0,
    prepTime: '14 min',
    popular: true,
    description:
      'Whipped hummus, smoky baba ghanoush, warm pita, falafel, grilled halloumi, olives, and lemon herb salad.',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'med-2',
    name: 'Herb Lemon Grilled Halloumi Bowl',
    cuisine: 'Mediterranean',
    meal: 'Lunch',
    diet: 'Veg',
    price: 14.5,
    prepTime: '12 min',
    popular: false,
    description:
      'Golden seared halloumi over roasted vegetables, quinoa tabbouleh, pomegranate jewels, and tahini drizzle.',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  },
];

export const ORDER_STATUS_STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Served' },
];
