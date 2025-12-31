import { Direction } from './direction';

export type CharacterAction = 'idle' | 'move' | 'attack' | 'hurt' | 'cast' | 'interact';

export interface CharacterState {
    direction: Direction;
    action: CharacterAction;
    isMoving: boolean;
    isLocked: boolean;
    hp?: number;
}

export interface CharacterCommand {
    characterId: string;
    action: CharacterAction;
    direction?: Direction;
}
