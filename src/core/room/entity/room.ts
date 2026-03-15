import { Entity } from '@/utils/entity';

export interface RoomProps {
  id?: string;
  name: string;
  description?: string;
  creatorId: string;
  joinCode: string;
  maxParticipants?: number;
  enableRecording?: boolean;
  settings?: Record<string, any>;
  status?: 'active' | 'ended' | 'archived';
  createdAt?: Date;
  updatedAt?: Date;
}

export class RoomEntity extends Entity<RoomProps> {
  constructor(props: RoomProps) {
    super(props);
    this.props.maxParticipants = props.maxParticipants || 500;
    this.props.enableRecording = props.enableRecording || false;
    this.props.status = props.status || 'active';
    this.props.settings = props.settings || {};
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string {
    return this.props.description;
  }

  get creatorId(): string {
    return this.props.creatorId;
  }

  get joinCode(): string {
    return this.props.joinCode;
  }

  get maxParticipants(): number {
    return this.props.maxParticipants;
  }

  get enableRecording(): boolean {
    return this.props.enableRecording;
  }

  get settings(): Record<string, any> {
    return this.props.settings;
  }

  get status(): 'active' | 'ended' | 'archived' {
    return this.props.status;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
