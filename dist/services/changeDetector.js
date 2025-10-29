"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChangeDetector = void 0;
class ChangeDetector {
    detectChanges(oldList, newList) {
        const changes = {
            added: [],
            removed: [],
            replaced: [],
            updated: []
        };
        // Create maps for easier comparison
        const oldMap = new Map(oldList.map(coin => [coin.id, coin]));
        const newMap = new Map(newList.map(coin => [coin.id, coin]));
        // Find added coins (in new but not in old)
        for (const newCoin of newList) {
            if (!oldMap.has(newCoin.id)) {
                changes.added.push(newCoin);
            }
        }
        // Find removed coins (in old but not in new)
        for (const oldCoin of oldList) {
            if (!newMap.has(oldCoin.id)) {
                changes.removed.push(oldCoin);
            }
        }
        // Find updated coins (same ID but different data)
        for (const newCoin of newList) {
            const oldCoin = oldMap.get(newCoin.id);
            if (oldCoin) {
                const coinChanges = [];
                if (Math.abs(newCoin.price - oldCoin.price) > 0.01) {
                    coinChanges.push(`Price: $${oldCoin.price.toFixed(2)} → $${newCoin.price.toFixed(2)}`);
                }
                if (Math.abs(newCoin.priceChange1h - oldCoin.priceChange1h) > 0.01) {
                    coinChanges.push(`1h: ${oldCoin.priceChange1h.toFixed(2)}% → ${newCoin.priceChange1h.toFixed(2)}%`);
                }
                if (Math.abs(newCoin.priceChange24h - oldCoin.priceChange24h) > 0.01) {
                    coinChanges.push(`24h: ${oldCoin.priceChange24h.toFixed(2)}% → ${newCoin.priceChange24h.toFixed(2)}%`);
                }
                if (Math.abs(newCoin.priceChange7d - oldCoin.priceChange7d) > 0.01) {
                    coinChanges.push(`7d: ${oldCoin.priceChange7d.toFixed(2)}% → ${newCoin.priceChange7d.toFixed(2)}%`);
                }
                if (Math.abs(newCoin.volume24h - oldCoin.volume24h) > 1000) {
                    coinChanges.push(`Volume: $${this.formatNumber(oldCoin.volume24h)} → $${this.formatNumber(newCoin.volume24h)}`);
                }
                if (Math.abs(newCoin.marketCap - oldCoin.marketCap) > 1000000) {
                    coinChanges.push(`Market Cap: $${this.formatNumber(oldCoin.marketCap)} → $${this.formatNumber(newCoin.marketCap)}`);
                }
                if (coinChanges.length > 0) {
                    changes.updated.push({
                        coin: newCoin,
                        changes: coinChanges
                    });
                }
            }
        }
        // Detect replacements (when a coin is removed and a new one is added at similar position)
        if (changes.added.length > 0 && changes.removed.length > 0) {
            for (const addedCoin of changes.added) {
                for (const removedCoin of changes.removed) {
                    // Check if they're at similar positions (within 2 ranks)
                    if (Math.abs(addedCoin.rank - removedCoin.rank) <= 2) {
                        changes.replaced.push({
                            old: removedCoin,
                            new: addedCoin
                        });
                        // Remove from added/removed lists since they're replacements
                        const addedIndex = changes.added.findIndex(coin => coin.id === addedCoin.id);
                        const removedIndex = changes.removed.findIndex(coin => coin.id === removedCoin.id);
                        if (addedIndex !== -1)
                            changes.added.splice(addedIndex, 1);
                        if (removedIndex !== -1)
                            changes.removed.splice(removedIndex, 1);
                    }
                }
            }
        }
        return changes;
    }
    hasChanges(changes) {
        return changes.added.length > 0 ||
            changes.removed.length > 0 ||
            changes.replaced.length > 0 ||
            changes.updated.length > 0;
    }
    formatNumber(num) {
        if (num >= 1e12)
            return (num / 1e12).toFixed(2) + 'T';
        if (num >= 1e9)
            return (num / 1e9).toFixed(2) + 'B';
        if (num >= 1e6)
            return (num / 1e6).toFixed(2) + 'M';
        if (num >= 1e3)
            return (num / 1e3).toFixed(2) + 'K';
        return num.toFixed(2);
    }
}
exports.ChangeDetector = ChangeDetector;
//# sourceMappingURL=changeDetector.js.map