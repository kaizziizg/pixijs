import { Character } from './Character';
import { CharacterCommand } from './characterTypes';

export class CharacterController {
    private characters = new Map<string, Character>();

    public register(character: Character) {
        this.characters.set(character.getId(), character);
    }

    public unregister(characterId: string) {
        this.characters.delete(characterId);
    }

    public dispatch(command: CharacterCommand) {
        const character = this.characters.get(command.characterId);
        if (!character) return;
        character.handleCommand(command);
    }

    public destroy() {
        this.characters.clear();
    }
}
