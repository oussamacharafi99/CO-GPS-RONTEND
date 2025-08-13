import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from "@ionic/angular";

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
})
export class HomePageComponent {

  constructor(private router: Router) {}

  goToDevices() {
    this.router.navigate(['/devices']);
  }

  goToMap() {
    const defaultDeviceId = 1; 
    this.router.navigate(['/position']);
  }
}
