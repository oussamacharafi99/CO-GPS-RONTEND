import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Device } from "../model/Device";
import { Observable } from "rxjs";
import { GpsDeviceInfos } from "../model/GpsDeviceInfos";

@Injectable({
  providedIn: 'root'
})

export class DeviceService {
  private _API = "http://localhost:9093/api";

  constructor(private http: HttpClient) {}

  getAllDevices(): Observable<Device[]> {
    return this.http.get<Device[]>(`${this._API}/device/all`);
  }

  getDevicePath(deviceId: number): Observable<GpsDeviceInfos[]> {
    return this.http.get<GpsDeviceInfos[]>(
      `${this._API}/gps_infos/get_by_id_device/${deviceId}`
    );
  }
}