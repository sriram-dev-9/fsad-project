package com.stagescript.service;

import com.stagescript.model.Character;
import com.stagescript.repository.CharacterRepository;
import com.stagescript.repository.ScriptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class CharacterService {

    private final CharacterRepository characterRepository;
    private final ScriptRepository scriptRepository;

    public List<Character> getAllCharacters() {
        return characterRepository.findAll();
    }

    public List<Character> getCharactersByScript(Long scriptId) {
        return characterRepository.findByScriptId(scriptId);
    }

    public Character getCharacterById(Long id) {
        return characterRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Character not found with id: " + id));
    }

    public Character createCharacter(Character character, Long scriptId) {
        var script = scriptRepository.findById(scriptId)
                .orElseThrow(() -> new NoSuchElementException("Script not found with id: " + scriptId));
        character.setScript(script);
        return characterRepository.save(character);
    }

    public Character updateCharacter(Long id, Character updated) {
        var existing = getCharacterById(id);
        existing.setName(updated.getName());
        existing.setType(updated.getType());
        existing.setDescription(updated.getDescription());
        existing.setActor(updated.getActor());
        existing.setFirstAppearance(updated.getFirstAppearance());
        existing.setColor(updated.getColor());
        return characterRepository.save(existing);
    }

    public void deleteCharacter(Long id) {
        if (!characterRepository.existsById(id)) {
            throw new NoSuchElementException("Character not found with id: " + id);
        }
        characterRepository.deleteById(id);
    }
}
