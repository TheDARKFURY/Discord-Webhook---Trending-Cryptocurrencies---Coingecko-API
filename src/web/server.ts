import express from 'express';
import cors from 'cors';
import path from 'path';
import { CoinData, ChangeDetection, AlertData } from '../types';

export class WebServer {
  private app: any;
  private currentCoins: CoinData[] = [];
  private lastUpdate: Date = new Date();
  private changes: ChangeDetection = { added: [], removed: [], replaced: [], updated: [] };
  private alerts: AlertData[] = [];

  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../../public')));
  }

  private setupRoutes(): void {
    // API Routes
    this.app.get('/api/current', (req: any, res: any) => {
      res.json({
        coins: this.currentCoins,
        lastUpdate: this.lastUpdate,
        count: this.currentCoins.length
      });
    });

    this.app.get('/api/changes', (req: any, res: any) => {
      res.json({
        changes: this.changes,
        hasChanges: this.hasChanges()
      });
    });

    this.app.get('/api/alerts', (req: any, res: any) => {
      res.json({
        alerts: this.alerts,
        count: this.alerts.length
      });
    });

    this.app.get('/api/status', (req: any, res: any) => {
      res.json({
        status: 'online',
        lastUpdate: this.lastUpdate,
        uptime: process.uptime(),
        currentCoinsCount: this.currentCoins.length,
        alertsCount: this.alerts.length
      });
    });

    // Serve the main HTML file
    this.app.get('/', (req: any, res: any) => {
      res.sendFile(path.join(__dirname, '../../public/index.html'));
    });
  }

  updateData(coins: CoinData[], changes: ChangeDetection, alertData?: AlertData): void {
    this.currentCoins = coins;
    this.changes = changes;
    this.lastUpdate = new Date();
    
    if (alertData) {
      this.alerts.unshift(alertData);
      // Keep only last 50 alerts
      if (this.alerts.length > 50) {
        this.alerts = this.alerts.slice(0, 50);
      }
    }
  }

  private hasChanges(): boolean {
    return this.changes.added.length > 0 || 
           this.changes.removed.length > 0 || 
           this.changes.replaced.length > 0 || 
           this.changes.updated.length > 0;
  }

  start(port: number): void {
    this.app.listen(port, () => {
      console.log(`Web server running on http://localhost:${port}`);
    });
  }
}
