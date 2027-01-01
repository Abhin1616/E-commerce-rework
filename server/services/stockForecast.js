const DAY = 24 * 60 * 60 * 1000;

// How long the stock will last at the recent rate of sale. Returns null when there are too few
// sales to say. A new listing is measured over the days it has existed, but never under a week.
export function daysLeft({ quantity, sold, listedAt, now = Date.now() }) {
    if (sold < 3) return null;
    const days = Math.min(30, Math.max(7, (now - listedAt) / DAY));
    return Math.floor(quantity / (sold / days));
}
