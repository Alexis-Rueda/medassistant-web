import { Routes } from '@angular/router';
import { PresentationPage } from './presentation-page/presentation-page';

const demoRoutes: Routes = [
  {
    path: 'presentation',
    component: PresentationPage,
  },
  {
    path: '**',
    redirectTo: 'presentation'
  }
];

export default demoRoutes;
