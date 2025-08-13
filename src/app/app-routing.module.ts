import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { DevicePageComponent } from './device-page/device-page.component';
import { HomePageComponent } from './home-page/home-page.component';
import { PositionPageComponent } from './position-page/position-page.component';
import { MapPageComponent } from './map-page/map-page.component';

const routes: Routes = [
    {
    path: '',
    component: HomePageComponent
  },
  {
    path: 'devices',
    component: DevicePageComponent
  },
  {
    path: 'position',
    component: PositionPageComponent
  },
  {
    path: 'map/:id',
    component: MapPageComponent
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
