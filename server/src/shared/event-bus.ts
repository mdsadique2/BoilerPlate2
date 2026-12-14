export interface DomainEventMap {
  'content.listed': {
    contentId: string;
    creatorId: string;
    contentType: string;
    priceCents: number;
  };
  'content.delisted': {
    contentId: string;
    creatorId: string;
  };
  'content.purchased': {
    contentId: string;
    buyerId: string;
    creatorId: string;
    purchasePriceCents: number;
    orderId: string;
  };
  'content.used': {
    contentId: string;
    userId: string;
  };
}

type EventName = keyof DomainEventMap;
type EventHandler<K extends EventName> = (payload: DomainEventMap[K]) => void;

class DomainEventBus {
  private readonly listeners = new Map<EventName, Set<EventHandler<never>>>();

  subscribe<K extends EventName>(event: K, handler: EventHandler<K>): () => void {
    const existing = this.listeners.get(event) ?? new Set();
    existing.add(handler as EventHandler<never>);
    this.listeners.set(event, existing);

    return () => {
      existing.delete(handler as EventHandler<never>);
    };
  }

  publish<K extends EventName>(event: K, payload: DomainEventMap[K]): void {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    for (const handler of handlers) {
      (handler as EventHandler<K>)(payload);
    }
  }
}

export const eventBus = new DomainEventBus();
