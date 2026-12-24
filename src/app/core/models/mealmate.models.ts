export type MealCategory =
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Desserts'
  | 'Healthy'
  | 'Vegetarian';

export type DifficultyLevel = 'Easy' | 'Medium';

export type GroceryAisle = 'Produce' | 'Pantry' | 'Protein & dairy' | 'Custom items';

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

export interface RecipeIngredient {
  name: string;
  quantity: string;
  aisle?: GroceryAisle;
}

export interface RecipeStep {
  title: string;
  description: string;
}

export interface RecipeNutrition {
  energy: string;
  protein: string;
  carbs: string;
  fat: string;
}

export interface RecipeReview {
  id: string;
  authorName: string;
  authorAvatar: string;
  rating: number;
  comment: string;
  createdAt?: string;
  postedAt?: number;
  mine?: boolean; 
}

export interface Recipe {
  id: string;
  title: string;
  shortTitle?: string;
  eyebrow: string;
  cuisine?: string;
  category: MealCategory;
  tags: MealCategory[];
  description: string;
  quickDescription?: string;
  image: string;
  authorId?: string; 
  authorName: string;
  authorAvatar: string;
  prepTime: string;
  cookTime: string;
  totalMinutes: number;
  difficulty: DifficultyLevel;
  servings: number;
  rating: number;
  reviewCount: number;
  featured?: boolean;
  popular?: boolean;
  saved?: boolean;
  liked?: boolean;
  authorFollowed?: boolean;
  ownedByUser?: boolean;
  justPublished?: boolean;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  nutrition: RecipeNutrition;
  reviews: RecipeReview[];
}

export interface CategoryTile {
  name: MealCategory;
  image: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  quote: string;
  recipeId: string;
}

export interface PlannerDay {
  key: string;
  dayCode: string;
  dateLabel: string;
  fullName: string;
  date?: Date;
  isHighlighted?: boolean;
}

export interface PlannerSlot {
  dayKey: string;
  mealType: MealType;
  recipeId: string | null;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  aisle: GroceryAisle;
  checked: boolean;
  isCustom?: boolean;
}

export interface NotificationItem {
  id: string;
  group: 'TODAY' | 'EARLIER';
  message: string;
  timeLabel: string;
  tag: 'LIKE' | 'COMMENT' | 'FOLLOW' | 'PLANNER' | 'RECIPE';
  avatar?: string;
  iconText?: string;
  unread: boolean;
  targetRoute: string;
  previewRecipeId?: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  role: string;
  bio: string;
  avatar: string;
  followersCount: number;
  email: string;
}

export type SortOption = 'Recommended' | 'Top rated' | 'Quickest';
export type TimeFilterOption = 'Any time' | '30 minutes or less' | 'Over 30 minutes';

export interface SearchFilters {
  query: string;
  category: MealCategory | 'All categories';
  time: TimeFilterOption;
  difficulty: DifficultyLevel | 'Any difficulty';
  ingredient: string;
  cuisine?: string;
  sort: SortOption;
}

export const CUISINES = ['Egyptian', 'Italian', 'Mediterranean', 'Asian', 'American', 'Other'];
