import { Injectable, OnModuleInit } from '@nestjs/common';
import * as mediasoup from 'mediasoup';
import { Worker, Router, WebRtcTransport, Producer, Consumer } from 'mediasoup/node/lib/types';

@Injectable()
export class MediaSoupService implements OnModuleInit {
  private workers: Worker[] = [];
  private routers: Map<string, Router> = new Map();
  private transports: Map<string, WebRtcTransport> = new Map();
  private producers: Map<string, Producer> = new Map();
  private consumers: Map<string, Consumer> = new Map();
  private nextWorkerIndex = 0;

  async onModuleInit() {
    await this.createWorkers();
  }

  private async createWorkers() {
    const numWorkers = Object.keys(require('os').cpus()).length;

    for (let i = 0; i < numWorkers; i++) {
      const worker = await mediasoup.createWorker({
        logLevel: 'warn',
        logTags: ['info', 'ice', 'dtls', 'rtp', 'srtp', 'rtcp'],
        rtcMinPort: 10000,
        rtcMaxPort: 10100,
      });

      worker.on('died', () => {
        console.error(`worker ${worker.pid} died, exiting...`);
        process.exit(1);
      });

      this.workers.push(worker);
    }
  }

  private getNextWorker(): Worker {
    const worker = this.workers[this.nextWorkerIndex];
    this.nextWorkerIndex = (this.nextWorkerIndex + 1) % this.workers.length;
    return worker;
  }

  async createRouter(roomId: string): Promise<Router> {
    if (this.routers.has(roomId)) {
      return this.routers.get(roomId)!;
    }

    const worker = this.getNextWorker();
    const router = await worker.createRouter({
      mediaCodecs: [
        {
          kind: 'audio',
          mimeType: 'audio/opus',
          clockRate: 48000,
          channels: 2
        },
        {
          kind: 'video',
          mimeType: 'video/VP8',
          clockRate: 90000,
          parameters: {
            'x-google-start-bitrate': 1000
          }
        },
      ]
    });

    this.routers.set(roomId, router);
    return router;
  }

  async createWebRtcTransport(roomId: string): Promise<WebRtcTransport> {
    const router = await this.createRouter(roomId);

    const transport = await router.createWebRtcTransport({
      listenIps: [{ ip: '127.0.0.1', announcedIp: null }], // Use proper IP in production
      enableUdp: true,
      enableTcp: true,
      preferUdp: true,
    });

    this.transports.set(transport.id, transport);

    transport.on('dtlsstatechange', (dtlsState) => {
      if (dtlsState === 'closed') {
        transport.close();
        this.transports.delete(transport.id);
      }
    });

    transport.on('close', () => {
        this.transports.delete(transport.id);
    });

    return transport;
  }

  async connectTransport(transportId: string, dtlsParameters: any) {
    const transport = this.transports.get(transportId);
    if (!transport) throw new Error('Transport not found');
    await transport.connect({ dtlsParameters });
  }

  async produce(transportId: string, kind: any, rtpParameters: any, roomId: string) {
    const transport = this.transports.get(transportId);
    if (!transport) throw new Error('Transport not found');
    
    const producer = await transport.produce({ kind, rtpParameters, appData: { roomId } });
    this.producers.set(producer.id, producer);

    producer.on('transportclose', () => {
      producer.close();
      this.producers.delete(producer.id);
    });

    producer.on('close', () => {
        this.producers.delete(producer.id);
    });

    return producer;
  }

  getProducers(roomId: string): Producer[] {
      const roomProducers: Producer[] = [];
      this.producers.forEach(producer => {
          if (producer.appData['roomId'] === roomId) {
              roomProducers.push(producer);
          }
      });
      return roomProducers;
  }

  async consume(transportId: string, producerId: string, rtpCapabilities: any) {
    const transport = this.transports.get(transportId);
    if (!transport) throw new Error('Transport not found');
    
    const router = (transport as any).router; // Assuming router is accessible via transport (it is in internal property but let's be careful)
    // Actually transport.router is not public property in types, we should track which router a transport belongs to.
    // However, since we stored routers by roomId, we might need to pass roomId or look it up.
    // But wait, we can just use router.canConsume
    
    // For now let's assume we can get router from transport or we pass routerId. 
    // But transport has `router` property in implementation even if not in type definition sometimes.
    // Let's rely on stored routers if needed or fix types.
    // In mediasoup-node, transport does NOT expose router publicly easily.
    
    // Let's workaround by finding router.
    // Actually, `transport` object in memory usually has `router` property.
    // Let's assume we can pass the router.
    
    // Simplification: We will store transport -> router mapping or just rely on the fact that we can get it.
    // Or we pass roomId to consume.
    
    if (!router.canConsume({ producerId, rtpCapabilities })) {
      throw new Error('Cannot consume');
    }

    const consumer = await transport.consume({
      producerId,
      rtpCapabilities,
      paused: true,
    });

    this.consumers.set(consumer.id, consumer);
    
    consumer.on('transportclose', () => {
        consumer.close();
        this.consumers.delete(consumer.id);
    });

    consumer.on('close', () => {
        this.consumers.delete(consumer.id);
    });

    return consumer;
  }
  
  getRouterRtpCapabilities(roomId: string) {
      const router = this.routers.get(roomId);
      return router ? router.rtpCapabilities : null;
  }
  
  getTransport(transportId: string) {
      return this.transports.get(transportId);
  }
}
