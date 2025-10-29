"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebServer = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
class WebServer {
    constructor() {
        this.currentCoins = [];
        this.lastUpdate = new Date();
        this.changes = { added: [], removed: [], replaced: [], updated: [] };
        this.alerts = [];
        this.app = (0, express_1.default)();
        this.setupMiddleware();
        this.setupRoutes();
    }
    setupMiddleware() {
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json());
        this.app.use(express_1.default.static(path_1.default.join(__dirname, '../../public')));
    }
    setupRoutes() {
        // API Routes
        this.app.get('/api/current', (req, res) => {
            res.json({
                coins: this.currentCoins,
                lastUpdate: this.lastUpdate,
                count: this.currentCoins.length
            });
        });
        this.app.get('/api/changes', (req, res) => {
            res.json({
                changes: this.changes,
                hasChanges: this.hasChanges()
            });
        });
        this.app.get('/api/alerts', (req, res) => {
            res.json({
                alerts: this.alerts,
                count: this.alerts.length
            });
        });
        this.app.get('/api/status', (req, res) => {
            res.json({
                status: 'online',
                lastUpdate: this.lastUpdate,
                uptime: process.uptime(),
                currentCoinsCount: this.currentCoins.length,
                alertsCount: this.alerts.length
            });
        });
        // Serve the main HTML file
        this.app.get('/', (req, res) => {
            res.sendFile(path_1.default.join(__dirname, '../../public/index.html'));
        });
    }
    updateData(coins, changes, alertData) {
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
    hasChanges() {
        return this.changes.added.length > 0 ||
            this.changes.removed.length > 0 ||
            this.changes.replaced.length > 0 ||
            this.changes.updated.length > 0;
    }
    start(port) {
        this.app.listen(port, () => {
            console.log(`Web server running on http://localhost:${port}`);
        });
    }
}
exports.WebServer = WebServer;
//# sourceMappingURL=server.js.map