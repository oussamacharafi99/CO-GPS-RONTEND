import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Device } from '../model/Device';
import { DeviceService } from '../service/Device.service';

@Component({
  selector: 'app-device-page',
  templateUrl: './device-page.component.html',
  styleUrls: ['./device-page.component.scss'],
})
export class DevicePageComponent implements OnInit {
  devices: Device[] = [];
  loading = true;

  constructor(private deviceService: DeviceService, private router: Router) {}

  ngOnInit() {
    this.deviceService.getAllDevices().subscribe({
      next: (devices) => {
        this.devices = devices;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur récupération devices', err);
        this.loading = false;
      },
    });
  }

  showDeviceOnMap(deviceId: number) {
    this.router.navigate(['/map', deviceId]);
  }
}

