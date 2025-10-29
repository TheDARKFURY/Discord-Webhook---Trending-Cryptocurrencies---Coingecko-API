import { CoinData, ChangeDetection } from '../types';
export declare class ChangeDetector {
    detectChanges(oldList: CoinData[], newList: CoinData[]): ChangeDetection;
    hasChanges(changes: ChangeDetection): boolean;
    private formatNumber;
}
//# sourceMappingURL=changeDetector.d.ts.map