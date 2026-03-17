import { containsText } from '../benchmark/utils.js';

export class DriveDocsService {
  constructor(world) {
    this.world = world;
  }

  listDocs() {
    return this.world.getService('drivedocs').docs;
  }

  searchDocs({ query }) {
    const docs = this.listDocs().filter((doc) => containsText(`${doc.id} ${doc.title} ${doc.body}`, query));
    return { docs };
  }

  getDoc({ docId }) {
    const doc = this.listDocs().find((item) => item.id === docId);
    if (!doc) throw new Error(`Doc not found: ${docId}`);
    return { doc };
  }

  updateDoc({ docId, body }) {
    const doc = this.listDocs().find((item) => item.id === docId);
    if (!doc) throw new Error(`Doc not found: ${docId}`);
    doc.body = body;
    return { doc };
  }

  appendDocSection({ docId, section }) {
    const doc = this.listDocs().find((item) => item.id === docId);
    if (!doc) throw new Error(`Doc not found: ${docId}`);
    doc.body = `${doc.body.trim()}\n\n${section}`.trim();
    return { doc };
  }
}
