package com.stagescript.controller;

import com.stagescript.model.Character;
import com.stagescript.service.CharacterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/characters")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class CharacterController {

    private final CharacterService characterService;

    // GET /api/characters
    @GetMapping
    public ResponseEntity<List<Character>> getAllCharacters() {
        return ResponseEntity.ok(characterService.getAllCharacters());
    }

    // GET /api/characters/script/{scriptId}
    @GetMapping("/script/{scriptId}")
    public ResponseEntity<List<Character>> getByScript(@PathVariable Long scriptId) {
        return ResponseEntity.ok(characterService.getCharactersByScript(scriptId));
    }

    // GET /api/characters/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Character> getById(@PathVariable Long id) {
        return ResponseEntity.ok(characterService.getCharacterById(id));
    }

    // POST /api/characters?scriptId=1
    @PostMapping
    public ResponseEntity<Character> create(
            @Valid @RequestBody Character character,
            @RequestParam Long scriptId) {
        Character created = characterService.createCharacter(character, scriptId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // PUT /api/characters/{id}
    @PutMapping("/{id}")
    public ResponseEntity<Character> update(
            @PathVariable Long id,
            @Valid @RequestBody Character character) {
        return ResponseEntity.ok(characterService.updateCharacter(id, character));
    }

    // DELETE /api/characters/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        characterService.deleteCharacter(id);
        return ResponseEntity.noContent().build();
    }
}
