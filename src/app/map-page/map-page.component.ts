import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DeviceService } from '../service/Device.service';
import * as L from 'leaflet';
import { GpsDeviceInfos } from '../model/GpsDeviceInfos';

@Component({
  selector: 'app-map-page',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.scss'],
})
export class MapPageComponent implements OnInit, OnDestroy {
  private map!: L.Map;
  deviceId!: number;
  private routePolyline!: L.Polyline;
  private markers: L.Marker[] = [];
  private currentPositionMarker!: L.Marker;
  private infoBubble!: L.Popup;
  private simulationInterval: any;
  
  gpsData: GpsDeviceInfos[] = [];
  currentIndex = 0;
  isPlaying = false;
  speedMultiplier = 1;
  totalDistance = 0;
  averageSpeed = 0;

  constructor(
    private route: ActivatedRoute,
    private deviceService: DeviceService
  ) {}

  ngOnInit() {
    this.deviceId = Number(this.route.snapshot.paramMap.get('id'));
    this.initMap();
    this.loadDevicePath();
  }

  ngOnDestroy() {
    this.pauseSimulation();
  }

  private initMap() {
    this.map = L.map('map').setView([34, 9], 6);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.infoBubble = L.popup({
      className: 'info-bubble',
      autoClose: false,
      closeButton: false,
      maxWidth: 300
    });
  }

  private loadDevicePath() {
    this.deviceService.getDevicePath(this.deviceId).subscribe({
      next: (data: GpsDeviceInfos[]) => {
        this.gpsData = data;
        if (this.gpsData.length > 0) {
          this.calculateStats();
          this.plotDevicePath();
        }
      },
      error: (err) => console.error('Error loading device path', err)
    });
  }

  private calculateStats() {
    // Calcul de la distance totale
    let distance = 0;
    for (let i = 1; i < this.gpsData.length; i++) {
      const prev = this.gpsData[i-1];
      const curr = this.gpsData[i];
      distance += this.calculateDistanceBetweenPoints(prev, curr);
    }
    this.totalDistance = parseFloat(distance.toFixed(2));

    // Calcul de la vitesse moyenne
    const speeds = this.gpsData.map(p => p.speed).filter(s => s > 0);
    this.averageSpeed = speeds.length > 0 
      ? parseFloat((speeds.reduce((a, b) => a + b) / speeds.length).toFixed(2))
      : 0;
  }

  private calculateDistanceBetweenPoints(p1: GpsDeviceInfos, p2: GpsDeviceInfos): number {
    const R = 6371; // Rayon de la Terre en km
    const dLat = this.deg2rad(p2.latitude - p1.latitude);
    const dLon = this.deg2rad(p2.longitude - p1.longitude);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(p1.latitude)) * Math.cos(this.deg2rad(p2.latitude)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  private plotDevicePath() {
    this.clearMap();
    
    const points = this.gpsData
      .filter(p => p.latitude && p.longitude)
      .map(p => L.latLng(p.latitude, p.longitude));

    if (points.length === 0) return;

    this.routePolyline = L.polyline(points, { 
      color: '#0066ff',
      weight: 5,
      opacity: 0.7,
      lineJoin: 'round'
    }).addTo(this.map);

    this.addSpecialMarkers(points[0], points[points.length - 1]);
    this.map.fitBounds(this.routePolyline.getBounds());

    this.currentPositionMarker = L.marker(points[0], {
      icon: L.divIcon({
        className: 'current-position-marker',
        html: '🚗',
        iconSize: [30, 30]
      }),
      zIndexOffset: 1000
    }).addTo(this.map);
  }

  private addSpecialMarkers(startPoint: L.LatLng, endPoint: L.LatLng) {
    // Start marker
    const startIcon = L.divIcon({
      className: 'start-marker',
      html: '<div class="marker-content">DÉPART</div>',
      iconSize: [60, 30]
    });
    
    const startMarker = L.marker(startPoint, { icon: startIcon })
      .bindPopup('Point de départ')
      .addTo(this.map);
    this.markers.push(startMarker);

    // End marker
    const endIcon = L.divIcon({
      className: 'end-marker',
      html: '<div class="marker-content">ARRIVÉE</div>',
      iconSize: [60, 30]
    });
    
    const endMarker = L.marker(endPoint, { icon: endIcon })
      .bindPopup('Point d\'arrivée')
      .addTo(this.map);
    this.markers.push(endMarker);
  }

  toggleSimulation() {
    if (this.isPlaying) {
      this.pauseSimulation();
    } else {
      this.startSimulation();
    }
  }

  startSimulation() {
    if (this.gpsData.length === 0) return;

    this.isPlaying = true;
    this.currentIndex = 0;

    this.simulationInterval = setInterval(() => {
      if (this.currentIndex >= this.gpsData.length) {
        this.pauseSimulation();
        return;
      }

      const currentPoint = this.gpsData[this.currentIndex];
      const latLng = L.latLng(currentPoint.latitude, currentPoint.longitude);

      this.currentPositionMarker.setLatLng(latLng);
      this.updateInfoBubble(currentPoint, latLng);

      this.currentIndex++;
    }, 1000 / this.speedMultiplier);
  }

  pauseSimulation() {
    this.isPlaying = false;
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
    }
  }

  updateInfoBubble(point: GpsDeviceInfos, latLng: L.LatLng) {
    const date = new Date(point.date).toLocaleString();
    
    this.infoBubble
      .setLatLng(latLng)
      .setContent(`
        <div class="info-bubble-content">
          <h3>Appareil #${this.deviceId}</h3>
          <div class="info-row">
            <span class="info-label">Date:</span>
            <span class="info-value">${date}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Position:</span>
            <span class="info-value">${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Vitesse:</span>
            <span class="info-value">${point.speed} km/h</span>
          </div>
          <div class="info-row">
            <span class="info-label">Moteur:</span>
            <span class="info-value">${point.ignition ? 'ON' : 'OFF'}</span>
          </div>
          <div class="info-row">
            <span class="info-label">RPM:</span>
            <span class="info-value">${point.rpm}</span>
          </div>
          <div class="stats-section">
            <div class="stat-item">
              <span class="stat-label">Distance:</span>
              <span class="stat-value">${this.totalDistance} km</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Vitesse moy.:</span>
              <span class="stat-value">${this.averageSpeed} km/h</span>
            </div>
          </div>
        </div>
      `)
      .openOn(this.map);
  }

  changeSpeed(factor: number) {
    this.speedMultiplier = factor;
    if (this.isPlaying) {
      this.pauseSimulation();
      this.startSimulation();
    }
  }

  private clearMap() {
    if (this.routePolyline) {
      this.map.removeLayer(this.routePolyline);
    }
    
    this.markers.forEach(marker => {
      this.map.removeLayer(marker);
    });
    this.markers = [];
  }
}