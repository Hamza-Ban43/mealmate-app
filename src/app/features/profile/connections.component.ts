import { Component, effect, inject, signal } from '@angular/core';
import { Firestore, doc, writeBatch } from '@angular/fire/firestore';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from '../../core/services/auth.service';
import { PeopleService, Person } from '../../core/services/people.service';
import { RecipeService } from '../../core/services/recipe.service';
import { reportError } from '../../core/services/report-error';
import { ConfirmService } from '../../shared/confirm';

@Component({
  selector: 'mm-connections',
  imports: [RouterLink, MatButtonModule, MatTabsModule],
  templateUrl: './connections.component.html',
  styleUrl: './connections.component.scss',
})
export class ConnectionsComponent {
  readonly recipes = inject(RecipeService);
  private auth = inject(AuthService);
  private people = inject(PeopleService);
  private confirm = inject(ConfirmService);
  private db = inject(Firestore);
  readonly followers = signal<Person[]>([]);
  readonly following = signal<Person[]>([]);

  constructor() {
    effect(() => void this.load(this.recipes.followingIds()).then((p) => this.following.set(p)));
    effect(() => {
      const uid = this.auth.uid();
      this.recipes.followersCount();
      if (this.auth.isDemo()) {
        void this.load(this.recipes.demoFollowerIds()).then((p) => this.followers.set(p));
      } else if (uid) {
        void this.people.followerIds(uid).then((ids) => this.load(ids)).then((p) => this.followers.set(p)).catch(reportError);
      }
    });
  }

  async remove(p: Person) {
    const me = this.auth.uid();
    if (!(await this.confirm.ask(`Remove ${p.name} from your followers?`))) return;
    if (this.auth.isDemo()) { this.recipes.demoFollowerIds.update((ids) => ids.filter((id) => id !== p.id)); this.recipes.followersCount.set(this.recipes.demoFollowerIds().length); return; }
    if (!me) return;
    const batch = writeBatch(this.db);
    batch.delete(doc(this.db, 'authors', me, 'followers', p.id));
    batch.delete(doc(this.db, 'users', p.id, 'following', me));
    await batch.commit().catch(reportError);
  }

  private load(ids: string[]) { return Promise.all(ids.map((id) => this.people.get(id))); }
}
