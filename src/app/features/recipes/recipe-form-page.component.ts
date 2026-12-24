import { MatSelectModule } from '@angular/material/select';
import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CUISINES, GroceryAisle, MealCategory } from '../../core/models/mealmate.models';
import { AuthService } from '../../core/services/auth.service';
import { ImageService } from '../../core/services/image.service';
import { RecipeService } from '../../core/services/recipe.service';

@Component({
  selector: 'mm-recipe-form-page',
  standalone: true,
  imports: [MatSelectModule, ReactiveFormsModule, RouterLink],
  templateUrl: './recipe-form-page.component.html',
  styleUrl: './recipe-form-page.component.scss',
})
export class RecipeFormPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly recipeService = inject(RecipeService);

  readonly isEdit = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly selectedPhoto = signal<string>('');
  readonly errorMessage = signal('');
  readonly isSubmitting = signal(false);

  private readonly auth = inject(AuthService);
  private readonly images = inject(ImageService);
  readonly formFilled = signal(false);

  constructor() {
    
    effect(() => {
      const id = this.editingId();
      const existing = id ? this.recipeService.getById(id) : undefined;
      if (!existing?.ownedByUser || this.formFilled()) return;

      this.selectedPhoto.set(existing.image);
      this.form.patchValue({
        title: existing.title,
        description: existing.description,
        cookingTime: parseInt(existing.cookTime, 10) || existing.totalMinutes,
        cuisine: existing.cuisine ?? 'Other',
        ...(existing.nutrition as object),
        servings: existing.servings,
        category: existing.category,
      });
      for (const ing of existing.ingredients) {
        this.ingredientsArray.push(
          this.fb.group({ name: [ing.name, Validators.required], quantity: [ing.quantity], aisle: [ing.aisle ?? 'Produce'] }),
        );
      }
      for (const st of existing.steps) {
        this.stepsArray.push(this.fb.nonNullable.control(st.description, Validators.required));
      }
      this.formFilled.set(true);
    });
  }

  readonly categories: MealCategory[] = [
    'Breakfast',
    'Lunch',
    'Dinner',
    'Desserts',
    'Healthy',
    'Vegetarian',
  ];

  readonly form = this.fb.group({
    title: ['', [Validators.required]],
    description: [''],
    cookingTime: [15, [Validators.required, Validators.min(1)]],
    cuisine: ['Egyptian'],
    energy: [''],
    protein: [''],
    carbs: [''],
    fat: [''],
    servings: [2, [Validators.required, Validators.min(1)]],
    category: ['Lunch' as MealCategory, [Validators.required]],
    ingredients: this.fb.array([]),
    steps: this.fb.array<FormControl<string>>([]),
  });

  get ingredientsArray(): FormArray {
    return this.form.controls.ingredients as FormArray;
  }

  get stepsArray() {
    return this.form.controls.steps;
  }

  ngOnInit(): void {
    const mode = this.route.snapshot.data['mode'];
    const id = this.route.snapshot.paramMap.get('id');

    if (mode === 'edit' && id) {
      this.isEdit.set(true);
      this.editingId.set(id);
      return;
    }

    this.addIngredient();
    this.addStep();
  }

  readonly cuisines = CUISINES;
  readonly aisles = ['Produce', 'Pantry', 'Protein & dairy'];
  readonly nutrients = ['energy', 'protein', 'carbs', 'fat'];

  addIngredient(): void {
    this.ingredientsArray.push(
      this.fb.group({ name: ['', Validators.required], quantity: [''], aisle: ['Produce'] }),
    );
  }

  addStep(): void {
    this.stepsArray.push(this.fb.nonNullable.control('', Validators.required));
  }

  fillSampleAdd(): void {
    this.form.patchValue({
      title: 'Lemon herb couscous',
      description: 'Fluffy couscous tossed with fresh herbs and lemon.',
      cookingTime: 15, servings: 2, category: 'Lunch', cuisine: 'Mediterranean',
      energy: '~340 kcal', protein: '~8 g', carbs: '~49 g', fat: '~12 g',
    });
    this.ingredientsArray.clear();
    this.stepsArray.clear();
    for (const [name, quantity, aisle] of [
      ['Couscous', '1 cup', 'Pantry'], ['Lemon', '1', 'Produce'],
      ['Parsley', '1 handful', 'Produce'], ['Olive oil', '2 tbsp', 'Pantry'],
    ]) {
      this.addIngredient();
      this.ingredientsArray.at(this.ingredientsArray.length - 1).patchValue({ name, quantity, aisle });
    }
    for (const step of [
      'Pour boiling water over the couscous and cover for 5 minutes.',
      'Fluff with a fork and stir in chopped parsley, lemon juice and olive oil.',
      'Season to taste and serve warm or chilled.',
    ]) this.stepsArray.push(this.fb.nonNullable.control(step, Validators.required));
    this.selectedPhoto.set('assets/images/cat-healthy.png');
  }

  keepCurrentPhoto(): void {
    const id = this.editingId();
    const existing = id ? this.recipeService.getById(id) : undefined;
    if (existing) this.selectedPhoto.set(existing.image);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.images
      .resize(file, 900)
      .then((image) => this.selectedPhoto.set(image))
      .catch((error) => this.errorMessage.set(error.message));
  }

  async onSubmit(): Promise<void> {
    if (this.isSubmitting()) return;
    this.errorMessage.set('');

    if (this.isEdit() && !this.formFilled()) {
      this.errorMessage.set('This recipe is still loading, or it is not yours to edit.');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Please fix the highlighted fields.');
      return;
    }

    const raw = this.form.getRawValue();
    const ingredients = (raw.ingredients as { name: string; quantity: string; aisle: GroceryAisle }[])
      .filter((i) => i.name.trim())
      .map((i) => ({ name: i.name.trim(), quantity: i.quantity.trim() || '1', aisle: i.aisle }));

    const steps = (raw.steps as string[])
      .filter((s) => s.trim())
      .map((desc, idx) => ({
        title: `Step ${idx + 1}`,
        description: desc.trim(),
      }));

    if (!raw.title?.trim() || !raw.description?.trim() || !ingredients.length || !steps.length) {
      this.errorMessage.set('Enter a title, description, at least one ingredient and one step.');
      return;
    }
    this.isSubmitting.set(true);
    const extra = {
      cuisine: raw.cuisine ?? 'Other',
      nutrition: { energy: raw.energy || '—', protein: raw.protein || '—', carbs: raw.carbs || '—', fat: raw.fat || '—' },
    };
    let image = this.selectedPhoto() || 'assets/images/cat-healthy.png';

    try {
      image = await this.images.saveImage(image, `recipes/${this.auth.uid()}/${Date.now()}.jpg`);
    } catch (error) {
      console.error(error);
      this.errorMessage.set('Could not upload the photo. Please try again.');
      this.isSubmitting.set(false);
      return;
    }

    try {
    if (this.isEdit() && this.editingId()) {
      const updated = await this.recipeService.updateRecipe(this.editingId()!, {
        title: raw.title ?? '',
        description: raw.description ?? '',
        cookingTime: `${raw.cookingTime} min`,
        ...extra,
        servings: Number(raw.servings) || 2,
        category: (raw.category as MealCategory) || 'Dinner',
        image,
        ingredients,
        steps,
      });
      if (!updated) throw new Error('You cannot edit this recipe.');
    } else {
      await this.recipeService.createRecipe({
        title: raw.title ?? 'Lemon herb couscous',
        description: raw.description ?? '',
        cookingTime: `${raw.cookingTime} min`,
        ...extra,
        servings: Number(raw.servings) || 2,
        category: (raw.category as MealCategory) || 'Lunch',
        image,
        ingredients,
        steps,
      });
    }

    await this.router.navigateByUrl('/profile');
    } catch {
      this.errorMessage.set('Could not save the recipe. Please try again.');
    } finally { this.isSubmitting.set(false); }
  }
}
