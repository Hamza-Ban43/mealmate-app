import { EXTRA_RECIPES } from './extra-recipes';
import {
  CategoryTile,
  CommunityPost,
  MealType,
  NotificationItem,
  PlannerDay,
  PlannerSlot,
  Recipe,
  ShoppingItem,
  UserProfile,
} from '../models/mealmate.models';

export const DEFAULT_USER: UserProfile = {
  name: 'Guest', handle: '', role: 'Guest', bio: '', avatar: 'assets/images/avatar-default.svg', followersCount: 0, email: '',
};

export const CATEGORY_TILES: CategoryTile[] = [
  { name: 'Breakfast', image: 'assets/images/cat-breakfast.png' },
  { name: 'Lunch', image: 'assets/images/cat-lunch.png' },
  { name: 'Dinner', image: 'assets/images/cat-dinner.png' },
  { name: 'Desserts', image: 'assets/images/cat-desserts.png' },
  { name: 'Healthy', image: 'assets/images/cat-healthy.png' },
  { name: 'Vegetarian', image: 'assets/images/cat-vegetarian.png' },
];

const ORIGINAL_RECIPES: Recipe[] = [
  {
    id: 'harvest-crunch-bowl',
    title: 'Harvest crunch bowl',
    shortTitle: 'Harvest bowl',
    eyebrow: 'LUNCH  /  VEGETARIAN',
    category: 'Lunch',
    tags: ['Lunch', 'Healthy', 'Vegetarian'],
    description:
      'Crisp greens, roasted sweet potato, chickpeas and creamy avocado, tossed in a lemon dressing.',
    quickDescription:
      'Crisp greens, roasted sweet potato, chickpeas and creamy avocado, tossed in a lemon dressing.',
    image: 'assets/images/recipe-harvest-bowl.png',
    cuisine: 'Mediterranean',
    authorName: 'Lena Park',
    authorAvatar: 'assets/images/avatar-lena.png',
    prepTime: '10 min',
    cookTime: '20 min',
    totalMinutes: 30,
    difficulty: 'Easy',
    servings: 2,
    rating: 4.9,
    reviewCount: 128,
    featured: true,
    popular: false,
    saved: false,
    liked: false,
    authorFollowed: false,
    ownedByUser: false,
    ingredients: [
      { name: 'Mixed greens', quantity: '3 cups', aisle: 'Produce' },
      { name: 'Sweet potato', quantity: '1 medium', aisle: 'Produce' },
      { name: 'Chickpeas', quantity: '1 cup', aisle: 'Pantry' },
      { name: 'Avocado', quantity: '1', aisle: 'Produce' },
      { name: 'Cherry tomatoes', quantity: '1 cup', aisle: 'Produce' },
      { name: 'Red cabbage', quantity: '½ cup', aisle: 'Produce' },
      { name: 'Lemon', quantity: '1', aisle: 'Produce' },
      { name: 'Olive oil', quantity: '2 tbsp', aisle: 'Pantry' },
    ],
    steps: [
      {
        title: 'Roast the sweet potato',
        description:
          'Heat the oven to 425°F / 220°C. Dice the sweet potato, toss with olive oil and salt, and roast for 20 minutes.',
      },
      {
        title: 'Make the dressing',
        description:
          'Whisk lemon juice with olive oil, a pinch of salt, and cracked black pepper.',
      },
      {
        title: 'Build the bowls',
        description:
          'Divide the greens, chickpeas, tomatoes and cabbage. Add avocado and roasted sweet potato, then drizzle with dressing.',
      },
    ],
    nutrition: {
      energy: '485 kcal',
      protein: '14 g',
      carbs: '53 g',
      fat: '24 g',
    },
    reviews: [
      {
        id: 'rev-1',
        authorName: 'Sam Rivera',
        authorAvatar: 'assets/images/avatar-sam.png',
        rating: 5,
        comment:
          'Bright and filling. The roasted sweet potato is especially good with extra lemon.',
      },
      {
        id: 'rev-2',
        authorName: 'Maya Chen',
        authorAvatar: 'assets/images/avatar-maya.png',
        rating: 5,
        comment:
          'Loved the mix of textures! I prepped the ingredients the night before.',
      },
    ],
  },
  {
    id: 'garden-pesto-pasta',
    title: 'Garden pesto pasta',
    shortTitle: 'Pesto pasta',
    eyebrow: 'DINNER  /  VEGETARIAN',
    category: 'Dinner',
    tags: ['Dinner', 'Vegetarian'],
    description:
      'A fresh weeknight pasta with basil pesto, peas and cherry tomatoes.',
    quickDescription:
      'Farfalle, cherry tomatoes, basil pesto and a squeeze of lemon.',
    image: 'assets/images/recipe-pesto-pasta.png',
    cuisine: 'Italian',
    authorName: 'Maya Chen',
    authorAvatar: 'assets/images/avatar-maya.png',
    prepTime: '10 min',
    cookTime: '15 min',
    totalMinutes: 25,
    difficulty: 'Easy',
    servings: 2,
    rating: 4.8,
    reviewCount: 94,
    featured: true,
    popular: false,
    saved: true,
    liked: false,
    authorFollowed: false,
    ownedByUser: true,
    ingredients: [
      { name: 'Farfalle pasta', quantity: '250 g', aisle: 'Pantry' },
      { name: 'Basil pesto', quantity: '3 tbsp', aisle: 'Pantry' },
      { name: 'Peas', quantity: '½ cup', aisle: 'Produce' },
      { name: 'Cherry tomatoes', quantity: '1 cup', aisle: 'Produce' },
      { name: 'Lemon', quantity: '1', aisle: 'Produce' },
    ],
    steps: [
      {
        title: 'Boil the pasta',
        description: 'Cook the farfalle in salted water until al dente.',
      },
      {
        title: 'Toss and finish',
        description:
          'Toss the pasta with pesto, cooked peas and halved tomatoes, then finish with a squeeze of lemon.',
      },
    ],
    nutrition: {
      energy: '520 kcal',
      protein: '16 g',
      carbs: '64 g',
      fat: '22 g',
    },
    reviews: [
      {
        id: 'rev-3',
        authorName: 'Sam Rivera',
        authorAvatar: 'assets/images/avatar-sam.png',
        rating: 5,
        comment: 'The basil makes this!',
      },
    ],
  },
  {
    id: 'pan-seared-salmon',
    title: 'Pan-seared salmon',
    shortTitle: 'Salmon dinner',
    eyebrow: 'DINNER  /  HEALTHY',
    category: 'Dinner',
    tags: ['Dinner', 'Healthy'],
    description: 'Tender salmon with creamy vegetables and fresh herbs.',
    quickDescription: 'Tender salmon with creamy vegetables and fresh herbs.',
    image: 'assets/images/recipe-salmon.png',
    cuisine: 'Asian',
    authorName: 'Sam Rivera',
    authorAvatar: 'assets/images/avatar-sam.png',
    prepTime: '10 min',
    cookTime: '25 min',
    totalMinutes: 35,
    difficulty: 'Medium',
    servings: 2,
    rating: 4.9,
    reviewCount: 112,
    featured: true,
    popular: false,
    saved: false,
    liked: false,
    authorFollowed: false,
    ownedByUser: false,
    ingredients: [
      { name: 'Salmon fillets', quantity: '2', aisle: 'Protein & dairy' },
      { name: 'Lemon', quantity: '1', aisle: 'Produce' },
      { name: 'Olive oil', quantity: '1 tbsp', aisle: 'Pantry' },
      { name: 'Fresh dill', quantity: '2 tbsp', aisle: 'Produce' },
    ],
    steps: [
      {
        title: 'Season the fillets',
        description: 'Pat salmon dry and season generously with salt and pepper.',
      },
      {
        title: 'Sear until crisp',
        description:
          'Sear skin-side down in hot olive oil for 4 minutes, flip, and finish with herbs and lemon.',
      },
    ],
    nutrition: {
      energy: '540 kcal',
      protein: '38 g',
      carbs: '12 g',
      fat: '36 g',
    },
    reviews: [],
  },
  {
    id: 'blueberry-pancakes',
    title: 'Blueberry pancakes',
    shortTitle: 'Blueberry pancakes',
    eyebrow: 'BREAKFAST  /  VEGETARIAN',
    category: 'Breakfast',
    tags: ['Breakfast', 'Vegetarian'],
    description:
      'Fluffy pancakes with blueberries and a drizzle of maple syrup.',
    quickDescription:
      'Fluffy pancakes with blueberries and a drizzle of maple syrup.',
    image: 'assets/images/recipe-pancakes.png',
    cuisine: 'American',
    authorName: 'Lena Park',
    authorAvatar: 'assets/images/avatar-lena.png',
    prepTime: '10 min',
    cookTime: '15 min',
    totalMinutes: 25,
    difficulty: 'Easy',
    servings: 2,
    rating: 4.8,
    reviewCount: 86,
    featured: false,
    popular: true,
    saved: true,
    liked: false,
    authorFollowed: false,
    ownedByUser: false,
    ingredients: [
      { name: 'Rolled oats', quantity: '1 cup', aisle: 'Pantry' },
      { name: 'Eggs', quantity: '2', aisle: 'Protein & dairy' },
      { name: 'Blueberries', quantity: '1 cup', aisle: 'Produce' },
      { name: 'Milk', quantity: '¾ cup', aisle: 'Protein & dairy' },
      { name: 'Baking powder', quantity: '1 tsp', aisle: 'Pantry' },
      { name: 'Maple syrup', quantity: '2 tbsp', aisle: 'Pantry' },
    ],
    steps: [
      {
        title: 'Whisk the batter',
        description: 'Blend oats into flour and whisk with eggs, milk and baking powder until smooth.',
      },
      {
        title: 'Cook until golden',
        description:
          'Fold in blueberries and cook on a warm griddle until bubbles form on top; flip and cook the other side. Serve with maple syrup.',
      },
    ],
    nutrition: {
      energy: '410 kcal',
      protein: '12 g',
      carbs: '61 g',
      fat: '13 g',
    },
    reviews: [],
  },
  {
    id: 'avocado-egg-toast',
    title: 'Avocado egg toast',
    shortTitle: 'Avocado egg toast',
    eyebrow: 'BREAKFAST  /  HEALTHY',
    category: 'Breakfast',
    tags: ['Breakfast', 'Healthy', 'Vegetarian'],
    description: 'Sourdough layered with smashed avocado and a fried egg.',
    quickDescription: 'Sourdough layered with smashed avocado and a fried egg.',
    image: 'assets/images/recipe-avocado-toast.png',
    cuisine: 'American',
    authorName: 'Maya Chen',
    authorAvatar: 'assets/images/avatar-maya.png',
    prepTime: '5 min',
    cookTime: '10 min',
    totalMinutes: 15,
    difficulty: 'Easy',
    servings: 1,
    rating: 4.7,
    reviewCount: 74,
    featured: false,
    popular: true,
    saved: true,
    liked: false,
    authorFollowed: false,
    ownedByUser: true,
    ingredients: [
      { name: 'Avocado', quantity: '1', aisle: 'Produce' },
      { name: 'Eggs', quantity: '2', aisle: 'Protein & dairy' },
      { name: 'Sourdough bread', quantity: '2 slices', aisle: 'Pantry' },
    ],
    steps: [
      {
        title: 'Toast and smash',
        description: 'Toast sourdough slices and mash ripe avocado with flaky salt.',
      },
      {
        title: 'Top with fried egg',
        description: 'Fry eggs to your liking and layer over the avocado toast.',
      },
    ],
    nutrition: {
      energy: '390 kcal',
      protein: '15 g',
      carbs: '29 g',
      fat: '24 g',
    },
    reviews: [],
  },
  {
    id: 'fudgy-cocoa-brownies',
    title: 'Fudgy cocoa brownies',
    shortTitle: 'Cocoa brownie',
    eyebrow: 'DESSERT  /  VEGETARIAN',
    category: 'Desserts',
    tags: ['Desserts', 'Vegetarian'],
    description: 'Dark cocoa brownies with crisp tops and fudgy centers.',
    quickDescription: 'Dark cocoa brownies with crisp tops and fudgy centers.',
    image: 'assets/images/recipe-brownies.png',
    cuisine: 'American',
    authorName: 'Sam Rivera',
    authorAvatar: 'assets/images/avatar-sam.png',
    prepTime: '15 min',
    cookTime: '30 min',
    totalMinutes: 45,
    difficulty: 'Medium',
    servings: 8,
    rating: 4.9,
    reviewCount: 142,
    featured: false,
    popular: true,
    saved: false,
    liked: false,
    authorFollowed: false,
    ownedByUser: false,
    ingredients: [
      { name: 'Dark cocoa powder', quantity: '½ cup', aisle: 'Pantry' },
      { name: 'Eggs', quantity: '3', aisle: 'Protein & dairy' },
      { name: 'Dark chocolate', quantity: '150 g', aisle: 'Pantry' },
      { name: 'Butter', quantity: '100 g', aisle: 'Protein & dairy' },
      { name: 'Sugar', quantity: '¾ cup', aisle: 'Pantry' },
      { name: 'Flour', quantity: '½ cup', aisle: 'Pantry' },
    ],
    steps: [
      {
        title: 'Melt chocolate and butter',
        description: 'Gently melt dark chocolate and butter together until glossy.',
      },
      {
        title: 'Fold and bake',
        description:
          'Whisk in eggs and sugar, fold in cocoa and flour, then bake at 350°F / 175°C for 28 minutes.',
      },
    ],
    nutrition: {
      energy: '310 kcal',
      protein: '5 g',
      carbs: '34 g',
      fat: '18 g',
    },
    reviews: [],
  },
];

export const SEED_RECIPES: Recipe[] = [
  ...ORIGINAL_RECIPES.map((recipe) => ({
    ...recipe,
    reviews: recipe.reviews.length ? recipe.reviews : [{
      id: recipe.id + '-sample-review',
      authorName: 'MealMate sample cook',
      authorAvatar: 'assets/images/avatar-default.svg',
      rating: 5,
      comment: 'A lovely recipe to add to your weekly plan.',
    }],
  })),
  ...EXTRA_RECIPES,
];

export const DEMO_USER: UserProfile = {
  name: 'Maya Chen', handle: '@mayachen', role: 'Demo home cook',
  bio: 'Exploring cuisines, sharing favorite recipes and planning weekly meals.',
  avatar: 'assets/images/avatar-maya.png', followersCount: 2, email: 'demo@example.invalid',
};

export const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    authorName: 'Lena Park',
    authorAvatar: 'assets/images/avatar-lena.png',
    quote:
      '“The crunch bowl is my new desk lunch. Toasting the chickpeas makes all the difference.”',
    recipeId: 'harvest-crunch-bowl',
  },
  {
    id: 'post-2',
    authorName: 'Sam Rivera',
    authorAvatar: 'assets/images/avatar-sam.png',
    quote:
      '“Prepped the dressing on Sunday and had lunch ready in five minutes all week.”',
    recipeId: 'harvest-crunch-bowl',
  },
  {
    id: 'post-3',
    authorName: 'Maya Chen',
    authorAvatar: 'assets/images/avatar-maya.png',
    quote:
      '“The pesto pasta rescued dinner again. A squeeze of lemon at the end is perfect.”',
    recipeId: 'garden-pesto-pasta',
  },
  { id: 'post-4', authorName: 'Sam Rivera', authorAvatar: 'assets/images/avatar-sam.png', quote: 'The crispy onions on Egyptian koshari are my favorite part.', recipeId: 'egyptian-koshari' },
];

const today = new Date();
const offset = (today.getDay() + 6) % 7; 

export const PLANNER_DAYS: PlannerDay[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
  (fullName, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset + i);
    return {
      key: fullName.slice(0, 3).toLowerCase(),
      dayCode: fullName.slice(0, 3).toUpperCase(),
      dateLabel: date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      fullName,
      date,
      isHighlighted: i === offset,
    };
  },
);

export const MEAL_ROWS: { mealType: MealType; subLabel: string }[] = [
  { mealType: 'Breakfast', subLabel: 'AM' },
  { mealType: 'Lunch', subLabel: 'MIDDAY' },
  { mealType: 'Dinner', subLabel: 'EVENING' },
  { mealType: 'Snacks', subLabel: 'ANYTIME' },
];

export const INITIAL_PLANNER_SLOTS: PlannerSlot[] = [
  
  { dayKey: 'mon', mealType: 'Breakfast', recipeId: 'blueberry-pancakes' },
  { dayKey: 'tue', mealType: 'Breakfast', recipeId: null },
  { dayKey: 'wed', mealType: 'Breakfast', recipeId: 'avocado-egg-toast' },
  { dayKey: 'thu', mealType: 'Breakfast', recipeId: null },
  { dayKey: 'fri', mealType: 'Breakfast', recipeId: null },
  { dayKey: 'sat', mealType: 'Breakfast', recipeId: 'blueberry-pancakes' },
  { dayKey: 'sun', mealType: 'Breakfast', recipeId: null },
  
  { dayKey: 'mon', mealType: 'Lunch', recipeId: 'harvest-crunch-bowl' },
  { dayKey: 'tue', mealType: 'Lunch', recipeId: 'garden-pesto-pasta' },
  { dayKey: 'wed', mealType: 'Lunch', recipeId: null },
  { dayKey: 'thu', mealType: 'Lunch', recipeId: 'harvest-crunch-bowl' },
  { dayKey: 'fri', mealType: 'Lunch', recipeId: null },
  { dayKey: 'sat', mealType: 'Lunch', recipeId: null },
  { dayKey: 'sun', mealType: 'Lunch', recipeId: 'avocado-egg-toast' },
  
  { dayKey: 'mon', mealType: 'Dinner', recipeId: null },
  { dayKey: 'tue', mealType: 'Dinner', recipeId: 'pan-seared-salmon' },
  { dayKey: 'wed', mealType: 'Dinner', recipeId: null },
  { dayKey: 'thu', mealType: 'Dinner', recipeId: 'garden-pesto-pasta' },
  { dayKey: 'fri', mealType: 'Dinner', recipeId: 'pan-seared-salmon' },
  { dayKey: 'sat', mealType: 'Dinner', recipeId: null },
  { dayKey: 'sun', mealType: 'Dinner', recipeId: null },
  
  { dayKey: 'mon', mealType: 'Snacks', recipeId: null },
  { dayKey: 'tue', mealType: 'Snacks', recipeId: null },
  { dayKey: 'wed', mealType: 'Snacks', recipeId: 'fudgy-cocoa-brownies' },
  { dayKey: 'thu', mealType: 'Snacks', recipeId: null },
  { dayKey: 'fri', mealType: 'Snacks', recipeId: null },
  { dayKey: 'sat', mealType: 'Snacks', recipeId: null },
  { dayKey: 'sun', mealType: 'Snacks', recipeId: 'fudgy-cocoa-brownies' },
];

export const BASE_SHOPPING_ITEMS: ShoppingItem[] = [
  { id: 'shop-0', name: 'Mixed greens', quantity: '6 cups', aisle: 'Produce', checked: false },
  { id: 'shop-1', name: 'Sweet potatoes', quantity: '2 medium', aisle: 'Produce', checked: false },
  { id: 'shop-2', name: 'Avocados', quantity: '4', aisle: 'Produce', checked: false },
  { id: 'shop-3', name: 'Cherry tomatoes', quantity: '2 cups', aisle: 'Produce', checked: false },
  { id: 'shop-4', name: 'Lemons', quantity: '2', aisle: 'Produce', checked: false },
  { id: 'shop-5', name: 'Chickpeas', quantity: '2 cups', aisle: 'Pantry', checked: false },
  { id: 'shop-6', name: 'Pasta', quantity: '500 g', aisle: 'Pantry', checked: false },
  { id: 'shop-7', name: 'Rolled oats', quantity: '1 cup', aisle: 'Pantry', checked: false },
  { id: 'shop-8', name: 'Salmon fillets', quantity: '4', aisle: 'Protein & dairy', checked: false },
  { id: 'shop-9', name: 'Eggs', quantity: '6', aisle: 'Protein & dairy', checked: false },
];

export const DEMO_PLANNER_SLOTS: PlannerSlot[] = PLANNER_DAYS.flatMap((day, i) => {
  const menus: Record<MealType, string[]> = {
    Breakfast: ['egyptian-ful','blueberry-pancakes','egyptian-taameya','avocado-egg-toast','egyptian-ful','blueberry-pancakes','egyptian-taameya'],
    Lunch: ['egyptian-koshari','italian-caprese','harvest-crunch-bowl','mexican-bean-tacos','egyptian-koshari','harvest-crunch-bowl','italian-caprese'],
    Dinner: ['egyptian-molokhia','garden-pesto-pasta','egyptian-mahshi','asian-vegetable-rice','pan-seared-salmon','indian-chana-masala','egyptian-molokhia'],
    Snacks: ['mediterranean-hummus','egyptian-basbousa','american-apple-crumble','fudgy-cocoa-brownies','mediterranean-hummus','egyptian-basbousa','american-apple-crumble'],
  };
  return MEAL_ROWS.map(({mealType}) => ({ dayKey: day.key, mealType, recipeId: menus[mealType][i] }));
});

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
export const DEMO_NOTIFICATIONS: NotificationItem[] = [
  { id: 'demo-1', group: 'TODAY', message: 'Sample: Lena liked your garden pesto pasta.', timeLabel: 'Just now', tag: 'LIKE', avatar: 'assets/images/avatar-lena.png', unread: true, targetRoute: '/recipes/garden-pesto-pasta', previewRecipeId: 'garden-pesto-pasta' },
  { id: 'demo-2', group: 'TODAY', message: 'Your sample weekly meal plan is ready.', timeLabel: '1 hour ago', tag: 'PLANNER', iconText: '✓', unread: true, targetRoute: '/planner' },
  { id: 'demo-3', group: 'EARLIER', message: 'Sample: Sam started following you.', timeLabel: 'Yesterday', tag: 'FOLLOW', avatar: 'assets/images/avatar-sam.png', unread: false, targetRoute: '/people/seed-sam-rivera' },
  { id: 'demo-4', group: 'EARLIER', message: 'Explore Egyptian Koshari in the recipe collection.', timeLabel: 'Yesterday', tag: 'RECIPE', iconText: '✓', unread: false, targetRoute: '/recipes/egyptian-koshari', previewRecipeId: 'egyptian-koshari' },
];
