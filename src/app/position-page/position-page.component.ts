// position-page.component.ts
import { Component, AfterViewInit } from '@angular/core';
import 'leaflet';

declare let L: any;

@Component({
  selector: 'app-position-page',
  templateUrl: './position-page.component.html',
  styleUrls: ['./position-page.component.scss'],
})
export class PositionPageComponent implements AfterViewInit {
  private map: any;

  ngAfterViewInit() {
    this.initMap();
  }

  private initMap() {
    if (!navigator.geolocation) {
      this.createFallbackMap();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.showMap(position.coords.latitude, position.coords.longitude);
      },
      () => {
        this.createFallbackMap();
      }
    );
  }

  private showMap(lat: number, lng: number) {
    this.map = L.map('map').setView([lat, lng], 15);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(this.map);

    L.marker([lat, lng])
     .addTo(this.map)
     .bindPopup('Votre position')
     .openPopup();

    setTimeout(() => this.map.invalidateSize(), 300);
  }

  private createFallbackMap() {
    this.showMap(48.8566, 2.3522); 
  }
}