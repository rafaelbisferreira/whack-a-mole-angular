import { Routes } from '@angular/router';
import { WhackAMole } from './whack-a-mole/whack-a-mole';

export const routes: Routes = [
  { path: '', redirectTo: '/whack-a-mole', pathMatch: 'full' },
  { path: 'whack-a-mole', component: WhackAMole }
];
