import { MealCategory, Recipe, GroceryAisle } from '../models/mealmate.models';

type Ingredient = [string, string, GroceryAisle];
interface SampleRecipe {
  id: string; title: string; cuisine: string; category: MealCategory; tags: MealCategory[];
  description: string; prep: number; cook: number; servings: number;
  ingredients: Ingredient[]; steps: string[]; nutrition: [string, string, string, string];
  review: string; author: 'Lena Park' | 'Sam Rivera' | 'Maya Chen';
  featured?: boolean; popular?: boolean; saved?: boolean;
}

function sample(s: SampleRecipe): Recipe {
  return {
    id: s.id, title: s.title, shortTitle: s.title, cuisine: s.cuisine,
    category: s.category, eyebrow: s.category.toUpperCase() + ' / ' + s.cuisine.toUpperCase(),
    tags: [...new Set([s.category, ...s.tags])], description: s.description,
    quickDescription: s.description, image: 'assets/images/recipe-' + s.id + '.jpg',
    authorName: s.author, authorAvatar: 'assets/images/avatar-' + s.author.split(' ')[0].toLowerCase() + '.png',
    prepTime: s.prep + ' min', cookTime: s.cook + ' min', totalMinutes: s.prep + s.cook,
    difficulty: s.prep + s.cook > 30 ? 'Medium' : 'Easy', servings: s.servings,
    rating: 5, reviewCount: 1, featured: !!s.featured, popular: !!s.popular, saved: !!s.saved,
    ingredients: s.ingredients.map(([name, quantity, aisle]) => ({ name, quantity, aisle })),
    steps: s.steps.map((description, i) => ({ title: 'Step ' + (i + 1), description })),
    nutrition: { energy: s.nutrition[0], protein: s.nutrition[1], carbs: s.nutrition[2], fat: s.nutrition[3] },
    reviews: [{ id: s.id + '-review', authorName: 'MealMate sample cook',
      authorAvatar: 'assets/images/avatar-default.svg', rating: 5, comment: s.review }],
  };
}

export const EXTRA_RECIPES: Recipe[] = [
  sample({ id: 'egyptian-koshari', title: 'Egyptian Koshari', cuisine: 'Egyptian', category: 'Lunch', tags: ['Vegetarian'],
    description: 'Egyptian street-food classic: rice, lentils, macaroni, chickpeas, tomato sauce and crisp onions.',
    prep: 20, cook: 35, servings: 4, author: 'Sam Rivera', featured: true, popular: true, saved: true,
    ingredients: [['Rice','1 cup','Pantry'],['Brown lentils','1 cup','Pantry'],['Macaroni','200 g','Pantry'],['Chickpeas','1 cup cooked','Pantry'],['Tomatoes','4','Produce'],['Onion','2','Produce'],['Garlic','3 cloves','Produce'],['Vinegar','2 tbsp','Pantry'],['Oil','3 tbsp','Pantry']],
    steps: ['Cook lentils until tender; cook rice and macaroni separately.', 'Simmer chopped tomatoes, garlic and vinegar into a sauce; fry sliced onions until golden.', 'Layer rice, lentils, pasta and chickpeas; spoon over sauce and crispy onions.'],
    nutrition: ['~590 kcal','~22 g','~96 g','~14 g'], review: 'The crunchy onion and tangy sauce make this a favorite.' }),
  sample({ id: 'egyptian-ful', title: 'Ful Medames', cuisine: 'Egyptian', category: 'Breakfast', tags: ['Healthy','Vegetarian'],
    description: 'Warm Egyptian fava beans with cumin, lemon, olive oil and fresh tomatoes.',
    prep: 5, cook: 10, servings: 2, author: 'Lena Park', popular: true, saved: true,
    ingredients: [['Cooked fava beans','2 cups','Pantry'],['Lemon','1','Produce'],['Tomato','1','Produce'],['Cumin','1 tsp','Pantry'],['Olive oil','1 tbsp','Pantry'],['Pita bread','2 rounds','Pantry']],
    steps: ['Warm beans with a splash of water and mash lightly.', 'Season with cumin, lemon juice and olive oil.', 'Top with diced tomato and serve with warm pita.'],
    nutrition: ['~440 kcal','~18 g','~65 g','~12 g'], review: 'A quick, satisfying Egyptian breakfast.' }),
  sample({ id: 'egyptian-taameya', title: 'Egyptian Taameya', cuisine: 'Egyptian', category: 'Breakfast', tags: ['Vegetarian'],
    description: 'Crisp green Egyptian falafel made from split fava beans and fresh herbs.',
    prep: 20, cook: 15, servings: 4, author: 'Maya Chen', saved: true,
    ingredients: [['Dried split fava beans','2 cups, soaked overnight','Pantry'],['Parsley','1 bunch','Produce'],['Cilantro','1 bunch','Produce'],['Onion','1','Produce'],['Garlic','3 cloves','Produce'],['Cumin','1 tsp','Pantry'],['Sesame seeds','2 tbsp','Pantry'],['Oil','for frying','Pantry']],
    steps: ['Drain soaked beans and pulse with herbs, onion, garlic and cumin until a thick paste forms.', 'Shape small patties and coat lightly with sesame seeds.', 'Fry in hot oil in batches until golden and cooked through; drain before serving.'],
    nutrition: ['~340 kcal','~15 g','~35 g','~15 g'], review: 'The fresh herbs give the inside a beautiful green color.' }),
  sample({ id: 'egyptian-molokhia', title: 'Molokhia with Chicken', cuisine: 'Egyptian', category: 'Dinner', tags: ['Healthy'],
    description: 'Traditional jute-leaf soup with garlic, coriander and tender chicken.',
    prep: 15, cook: 35, servings: 4, author: 'Sam Rivera', featured: true,
    ingredients: [['Molokhia leaves','400 g','Produce'],['Chicken thighs','4','Protein & dairy'],['Chicken stock','4 cups','Pantry'],['Garlic','5 cloves','Produce'],['Ground coriander','2 tsp','Pantry'],['Ghee','1 tbsp','Protein & dairy'],['Rice','1 cup','Pantry']],
    steps: ['Simmer chicken in stock until cooked through (74°C), then set aside; cook rice separately.', 'Stir chopped molokhia into hot stock and warm gently without boiling vigorously.', 'Fry garlic and coriander in ghee, stir into soup and serve with chicken and rice.'],
    nutrition: ['~510 kcal','~32 g','~49 g','~19 g'], review: 'The garlic and coriander topping gives the soup wonderful aroma.' }),
  sample({ id: 'egyptian-mahshi', title: 'Mahshi Stuffed Vegetables', cuisine: 'Egyptian', category: 'Dinner', tags: ['Vegetarian'],
    description: 'Zucchini and peppers filled with tomato rice, dill and parsley.',
    prep: 30, cook: 40, servings: 4, author: 'Lena Park', popular: true,
    ingredients: [['Zucchini','4','Produce'],['Bell peppers','4','Produce'],['Rice','1 cup','Pantry'],['Tomatoes','3','Produce'],['Onion','1','Produce'],['Dill','1 bunch','Produce'],['Parsley','1 bunch','Produce'],['Vegetable stock','2 cups','Pantry'],['Olive oil','2 tbsp','Pantry']],
    steps: ['Core vegetables; mix washed rice with chopped tomatoes, onion, herbs and oil.', 'Fill each vegetable about two-thirds full to leave room for rice expansion.', 'Arrange upright in a pot, add stock, cover and simmer until rice and vegetables are tender.'],
    nutrition: ['~320 kcal','~7 g','~52 g','~10 g'], review: 'The dill and parsley make the rice extra fragrant.' }),
  sample({ id: 'egyptian-basbousa', title: 'Egyptian Basbousa', cuisine: 'Egyptian', category: 'Desserts', tags: ['Vegetarian'],
    description: 'Golden semolina cake soaked in lemon-scented syrup and topped with almonds.',
    prep: 10, cook: 30, servings: 8, author: 'Maya Chen', popular: true,
    ingredients: [['Semolina','2 cups','Pantry'],['Yogurt','1 cup','Protein & dairy'],['Butter','100 g','Protein & dairy'],['Sugar','1½ cups','Pantry'],['Baking powder','1 tsp','Pantry'],['Lemon','1','Produce'],['Almonds','8','Pantry']],
    steps: ['Mix semolina, yogurt, melted butter, half a cup of sugar and baking powder; spread in a greased pan.', 'Score squares, add almonds and bake at 180°C until golden.', 'Simmer remaining sugar with 1 cup water and lemon juice; pour over the hot cake.'],
    nutrition: ['~330 kcal','~5 g','~48 g','~13 g'], review: 'The lemon syrup keeps every square moist.' }),
  sample({ id: 'italian-caprese', title: 'Caprese Salad', cuisine: 'Italian', category: 'Lunch', tags: ['Healthy','Vegetarian'],
    description: 'Fresh tomatoes, mozzarella, fragrant basil and olive oil.', prep: 10, cook: 0, servings: 2, author: 'Maya Chen',
    ingredients: [['Tomatoes','3','Produce'],['Mozzarella','150 g','Protein & dairy'],['Basil','1 handful','Produce'],['Olive oil','2 tbsp','Pantry']],
    steps: ['Slice tomatoes and mozzarella.', 'Alternate slices on a plate with basil.', 'Drizzle with olive oil and season to taste.'], nutrition: ['~340 kcal','~15 g','~9 g','~27 g'], review: 'Fresh basil is the perfect finishing touch.' }),
  sample({ id: 'asian-vegetable-rice', title: 'Vegetable Fried Rice', cuisine: 'Asian', category: 'Dinner', tags: ['Vegetarian'],
    description: 'Wok-tossed rice with eggs, colorful vegetables and soy sauce.', prep: 10, cook: 15, servings: 2, author: 'Sam Rivera',
    ingredients: [['Cooked rice','3 cups','Pantry'],['Eggs','2','Protein & dairy'],['Carrots','1','Produce'],['Peas','½ cup','Produce'],['Spring onions','2','Produce'],['Soy sauce','2 tbsp','Pantry'],['Oil','1 tbsp','Pantry']],
    steps: ['Scramble eggs and set aside.', 'Stir-fry diced carrots and peas until tender; add chilled cooked rice.', 'Stir through soy sauce, eggs and spring onions until piping hot.'], nutrition: ['~540 kcal','~17 g','~82 g','~15 g'], review: 'Great for using leftover rice.' }),
  sample({ id: 'mediterranean-hummus', title: 'Lemon Hummus', cuisine: 'Mediterranean', category: 'Healthy', tags: ['Vegetarian'],
    description: 'Creamy chickpea dip with tahini, lemon and garlic.', prep: 10, cook: 0, servings: 4, author: 'Lena Park', saved: true,
    ingredients: [['Chickpeas','2 cups cooked','Pantry'],['Tahini','3 tbsp','Pantry'],['Lemon','1','Produce'],['Garlic','1 clove','Produce'],['Olive oil','1 tbsp','Pantry']],
    steps: ['Blend chickpeas with tahini, garlic and lemon.', 'Add cold water a spoonful at a time until smooth.', 'Serve with olive oil and vegetables or pita.'], nutrition: ['~220 kcal','~8 g','~24 g','~11 g'], review: 'Smooth and bright with plenty of lemon.' }),
  sample({ id: 'american-apple-crumble', title: 'Apple Oat Crumble', cuisine: 'American', category: 'Desserts', tags: ['Vegetarian'],
    description: 'Baked cinnamon apples with a golden oat topping.', prep: 15, cook: 30, servings: 4, author: 'Maya Chen',
    ingredients: [['Apples','4','Produce'],['Rolled oats','1 cup','Pantry'],['Butter','50 g','Protein & dairy'],['Brown sugar','¼ cup','Pantry'],['Cinnamon','1 tsp','Pantry']],
    steps: ['Slice apples and toss with cinnamon and half the sugar.', 'Rub butter into oats and remaining sugar and scatter over apples.', 'Bake at 180°C until golden and bubbling.'], nutrition: ['~320 kcal','~4 g','~50 g','~12 g'], review: 'Delicious served warm.' }),
  sample({ id: 'mexican-bean-tacos', title: 'Mexican Black Bean Tacos', cuisine: 'Other', category: 'Lunch', tags: ['Vegetarian','Healthy'],
    description: 'Soft tortillas with seasoned black beans, avocado and fresh tomato salsa.', prep: 10, cook: 10, servings: 2, author: 'Sam Rivera',
    ingredients: [['Black beans','1 can','Pantry'],['Tortillas','4','Pantry'],['Avocado','1','Produce'],['Tomatoes','2','Produce'],['Lime','1','Produce'],['Cumin','1 tsp','Pantry']],
    steps: ['Warm beans with cumin and a little water.', 'Dice tomato and avocado; dress with lime juice.', 'Warm tortillas and fill with beans and salsa.'], nutrition: ['~490 kcal','~17 g','~65 g','~19 g'], review: 'A simple lunch with fresh toppings.' }),
  sample({ id: 'indian-chana-masala', title: 'Indian Chana Masala', cuisine: 'Other', category: 'Dinner', tags: ['Vegetarian','Healthy'],
    description: 'Chickpeas simmered in a warming tomato and spice gravy.', prep: 10, cook: 25, servings: 3, author: 'Lena Park',
    ingredients: [['Chickpeas','2 cans','Pantry'],['Onion','1','Produce'],['Tomatoes','3','Produce'],['Ginger','1 tbsp','Produce'],['Garlic','2 cloves','Produce'],['Garam masala','2 tsp','Pantry'],['Oil','1 tbsp','Pantry']],
    steps: ['Sauté chopped onion, ginger and garlic in oil.', 'Add tomatoes and garam masala; simmer until thick.', 'Add drained chickpeas and simmer 15 minutes; serve with rice or bread.'], nutrition: ['~310 kcal','~13 g','~45 g','~9 g'], review: 'The tomato and spices taste even better the next day.' }),
];
