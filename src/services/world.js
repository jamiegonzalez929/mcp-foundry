import { deepClone } from '../benchmark/utils.js';

export class BenchmarkWorld {
  constructor(snapshot) {
    this.state = deepClone(snapshot);
  }

  snapshot() {
    return deepClone(this.state);
  }

  getService(name) {
    if (!this.state[name]) {
      throw new Error(`Unknown service: ${name}`);
    }
    return this.state[name];
  }
}
