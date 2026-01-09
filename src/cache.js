class Cache {
  constructor(maxSize = 50) {
    this.maxSize = maxSize;
    this.data = new Map();
    this.timestamps = new Map();
    this.hitCount = new Map();
  }

  set(key, value, ttl = null) {
    if (this.data.size >= this.maxSize && !this.data.has(key)) {
      const leastUsed = this.findLeastUsedKey();
      if (leastUsed) {
        this.data.delete(leastUsed);
        this.timestamps.delete(leastUsed);
        this.hitCount.delete(leastUsed);
      }
    }

    this.data.set(key, value);
    this.timestamps.set(key, Date.now());
    this.hitCount.set(key, 0);
  }

  get(key) {
    const entry = this.data.get(key);
    if (entry === undefined) {
      return null;
    }

    const timestamp = this.timestamps.get(key);
    const now = Date.now();
    
    if (timestamp && now - timestamp > 3600000) {
      this.data.delete(key);
      return null;
    }

    const hits = this.hitCount.get(key) || 0;
    this.hitCount.set(key, hits + 1);
    
    return entry;
  }

  has(key) {
    return this.data.has(key) && this.get(key) !== null;
  }

  findLeastUsedKey() {
    let minHits = Infinity;
    let leastUsedKey = null;

    for (const [key, hits] of this.hitCount.entries()) {
      if (hits < minHits) {
        minHits = hits;
        leastUsedKey = key;
      }
    }

    return leastUsedKey;
  }

  clear() {
    this.data.clear();
    this.timestamps.clear();
    this.hitCount.clear();
  }

  size() {
    return this.data.size;
  }

  keys() {
    const result = [];
    for (const key of this.data.keys()) {
      if (this.get(key) !== null) {
        result.push(key);
      }
    }
    return result;
  }

  stats() {
    return {
      size: this.data.size,
      maxSize: this.maxSize,
      hitCount: Array.from(this.hitCount.values()).reduce((a, b) => a + b, 0),
      keys: this.keys().length
    };
  }
}

module.exports = Cache;
